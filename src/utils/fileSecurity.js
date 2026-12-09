const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_OUTPUT_DIMENSION = 1600; // lado máximo de la vista previa
const MAX_SOURCE_SIDE = 10000; // evita imágenes con dimensiones absurdas
const MAX_SOURCE_PIXELS = 50_000_000; // ~50 MP: cubre fotos típicas de celular

/**
 * Valida de forma estricta imágenes subidas por el usuario para evitar XSS
 * (bloquea SVG, HTML o archivos renombrados) y exceso de tamaño.
 */
export async function validateSafeImageFile(file) {
  if (!file) {
    return { ok: false, error: 'No se seleccionó ningún archivo.' };
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (ext === 'svg' || file.type === 'image/svg+xml') {
    return {
      ok: false,
      error:
        'Por seguridad no se permiten archivos SVG subidos por usuarios. Usá PNG, JPG o WEBP.',
    };
  }

  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Formato inválido. Solo se admiten imágenes PNG, JPG o WEBP.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: 'La imagen supera el límite de 10 MB.',
    };
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });

  // Verificar que realmente decodifique como imagen válida en el navegador
  const decoded = await new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({ ok: true, img, width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ ok: false });
    img.src = dataUrl;
  });

  if (!decoded.ok || !decoded.width || !decoded.height) {
    return {
      ok: false,
      error: 'El archivo no pudo decodificarse como una imagen válida.',
    };
  }

  // Evitar imágenes con dimensiones desproporcionadas (decompression bombs)
  if (
    decoded.width > MAX_SOURCE_SIDE ||
    decoded.height > MAX_SOURCE_SIDE ||
    decoded.width * decoded.height > MAX_SOURCE_PIXELS
  ) {
    return {
      ok: false,
      error: 'La imagen tiene dimensiones demasiado grandes. Usá una foto de hasta 50 MP.',
    };
  }

  // Si ya es chica, no hace falta recomprimir: se usa tal cual.
  if (
    decoded.width <= MAX_OUTPUT_DIMENSION &&
    decoded.height <= MAX_OUTPUT_DIMENSION
  ) {
    return { ok: true, dataUrl };
  }

  // Redimensionar para que la vista previa no consuma memoria de más.
  const scale = Math.min(
    1,
    MAX_OUTPUT_DIMENSION / Math.max(decoded.width, decoded.height)
  );
  const outputWidth = Math.max(1, Math.round(decoded.width * scale));
  const outputHeight = Math.max(1, Math.round(decoded.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      ok: false,
      error: 'No se pudo preparar la vista previa de la imagen.',
    };
  }

  // JPEG no tiene transparencia: se rellena con blanco para evitar fondos negros.
  if (file.type === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outputWidth, outputHeight);
  }

  ctx.drawImage(decoded.img, 0, 0, outputWidth, outputHeight);

  const outputType =
    file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
  const quality = outputType === 'image/jpeg' ? 0.85 : 0.9;
  const resizedDataUrl = canvas.toDataURL(outputType, quality);

  return { ok: true, dataUrl: resizedDataUrl };
}
