# Ecobolsas Corazón Mío — Studio de Pedidos & Cotizador IA

**Propuesta 2 · Diplomatura / Maestría en Inteligencia Artificial — UTN**  
Continuidad directa del proyecto de identidad y video institucional del Módulo 1 (`00_BIBLIA_DE_MARCA.md`).

---

## 1. Qué resuelve la aplicación (Valor real)

Hoy las consultas y presupuestos de **Ecobolsas Corazón Mío** ingresan manualmente por WhatsApp y dependen de Marina Dayenoff y Adri ("la multi"). Esta aplicación digitaliza y acelera el proceso comercial y operativo en tres módulos:

1. **Portal Escuelas & Cotizador (`PortalClientes`):**
   - **Asistente IA en lenguaje natural (modo híbrido):** La escuela escribe su consulta como en WhatsApp y la IA extrae institución, fecha de acto/entrega, productos, cantidades, color de friselina y datos faltantes a confirmar.
   - **Previsualizador artesanal:** Muestra la bolsa de friselina gruesa en la paleta oficial (*verde musgo, marrón tierra, blanco crudo, negro profundo*) con carga opcional y segura del escudo del colegio.
   - **Cierre directo a WhatsApp:** Calcula el presupuesto orientativo y arma el mensaje listo para enviar a `+54 9 358 561 6453`.
2. **Panel Operativo "Marina & Adri" (`PanelInterno`):**
   - Tablero de pedidos con estados reales (*Consulta → Presupuestado → En diseño (Marina) → Costura / Estampado → Listo para entregar*).
   - Estimación automática de metros de friselina necesarios para corte.
   - **Redactor de respuestas WhatsApp con IA** respetando las reglas de `00_BIBLIA_DE_MARCA.md` (tono argentino, efectivo o transferencia, entrega presencial/coordinada, sin nombrar estampadores tercerizados ni inventar precios).
   - Exportar / Importar respaldo en `.json`.
3. **Tarifas & Seguridad (`ConfigPrecios`):**
   - Precios base editables por Marina o Adri (sin precios viejos fijos).
   - Panel en vivo de estado de IA y controles de seguridad aplicados.

---

## 2. Justificación estratégica de Antigravity

- **Continuidad con la base de conocimiento del proyecto:** Antigravity trabajó directamente sobre el workspace del Módulo 1, leyendo `00_BIBLIA_DE_MARCA.md` y reutilizando el logo vectorial (`05_EcoBolsas_Logo_Vectorial.svg`).
- **Arquitectura segura sin exposición de secretos:** En lugar de una app estática que exponga claves API en el HTML/JS compilado, se construyó una arquitectura **Cliente React + Proxy Backend en Node.js/Express**.
- **Modo híbrido resiliente:** Si el servidor tiene `GEMINI_API_KEY` configurada en `.env`, utiliza `@google/genai` (`gemini-3.5-flash-lite`); si no hay clave o falla la cuota, activa automáticamente el motor inteligente local sin interrumpir el servicio.
- **Desarrollo agéntico verificable:** Antigravity planificó, generó frontend y backend, compiló producción (`dist/`), ejecutó pruebas automáticas de API y seguridad, y verificó la interfaz en navegador real.

---

## 3. Seguridad implementada

- **Cero secretos en el cliente:** No se usa prefijo `VITE_` para claves, ni se guardan API keys en HTML, JS ni `localStorage`.
- **Proxy backend + Rate Limiting:** `/api/ai/*` valida entradas con `zod`, limita a 30 req/min por IP y nunca expone stack traces.
- **Cabeceras HTTP de seguridad:** `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` y deshabilitación de `X-Powered-By`.
- **Subida segura de escudos:** Solo acepta `PNG`, `JPG` o `WEBP` hasta 10 MB, verifica la decodificación real, redimensiona la vista previa a un máximo de 1600 px y bloquea archivos `.svg` para evitar XSS.

---

## 4. Cómo ejecutarla

### Opción rápida (Windows)
Hacer doble clic en `INICIAR_APP.bat`.

### Desde terminal
```bash
npm.cmd install
npm.cmd run build
npm.cmd start
```
Luego abrir `http://localhost:3000`.

### Activar Gemini API real (opcional)
1. Copiar `.env.example` a `.env`.
2. Pegar tu clave de Google AI Studio en `GEMINI_API_KEY=...` (solo en el servidor).
3. Reiniciar con `npm.cmd start`.

---

## 5. Guion sugerido para el Zoom (3 a 5 minutos)

1. **Contexto (30s):** Mostrar que continúa el proyecto *Ecobolsas Corazón Mío* del Módulo 1 usando la misma Biblia de Marca y logo.
2. **Demo Portal Escuelas (1m 30s):** Hacer clic en *"Ejemplo 1"* → *"Interpretar pedido"* → mostrar cómo autocompleta ítems, color y datos faltantes → mostrar el previsualizador de bolsa y el botón a WhatsApp → *"Guardar en Panel Marina & Adri"*.
3. **Demo Panel Marina & Adri (1m):** Cambiar de pestaña → mostrar el nuevo pedido, métricas de metros de friselina y generar una respuesta de WhatsApp con el redactor IA.
4. **Demo Seguridad y Arquitectura (1m):** Ir a *"Tarifas & Seguridad"*, mostrar el estado en vivo y explicar que las claves viven solo en el servidor Node/Express (cero secretos en HTML/JS), con CSP y validación de archivos.
