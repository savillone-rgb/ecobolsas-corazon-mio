# Presentación 5 Minutos + Contenido para Gamma + Preguntas de la Profe

---

## 1. Cómo pasar esto a Gamma en 2 minutos (si querés usar Gamma)

1. Entrá a **gamma.app** → **Crear nuevo** → **Pegar texto** (*Paste in text*).
2. Copiá el bloque **"Texto para pegar en Gamma"** de abajo.
3. En la configuración de tema / colores de Gamma, cargá la paleta exacta de **Ecobolsas Corazón Mío**:
   - **Color principal (Acento):** `#3B5238` (Verde musgo)
   - **Color secundario:** `#7B5334` (Marrón tierra)
   - **Fondo:** `#FAF8F5` (Blanco cálido / crema)
   - **Texto:** `#1A1A18` (Negro profundo)
4. *(Plan B listo para usar)*: Ya tenés también **`PRESENTACION_ECOBOLSAS.html`** en esta carpeta con esos mismos colores y el logo real; lo abrís en Chrome y pasás las diapositivas con las flechas `←` / `→` (con `F11` queda en pantalla completa, súper liviano).

---

## 2. Texto para pegar en Gamma (7 diapositivas)

```markdown
# Ecobolsas Corazón Mío — Studio de Pedidos & Cotizador IA
Diplomatura en Inteligencia Artificial · UTN · Propuesta 2
De un emprendimiento artesanal con gestión manual a una aplicación real, segura y validada con su fundadora.
---
# 1. El Problema Real
Ecobolsas Corazón Mío (12 años, Río Cuarto) confecciona bolsas de friselina gruesa en serigrafía y productos escolares.
- Hoy toda la venta y cotización pasa manualmente por WhatsApp entre Marina y Adri ("la multi").
- Consultas incompletas: faltan medidas, colores de manija, estampa o fecha de acto.
- Pedidos complejos con múltiples tamaños y colores en un mismo colegio.
- Sin control unificado de rinde por rollo, etapas de taller ni rentabilidad neta por pedido.
---
# 2. ¿Por qué elegimos Antigravity de forma estratégica?
- Continuidad del proyecto: Antigravity leyó directo la Biblia de Marca y los logos del Módulo 1.
- Control de arquitectura: permitió separar Frontend (React) de un Backend Proxy (Node/Express) para proteger claves API.
- Código propio y auditable: sin plantillas cerradas ni vendor lock-in.
- Ciclo agéntico verificable: planificación, código, pruebas automatizadas de seguridad y verificación en navegador real.
---
# 3. Proceso de Producción: Co-diseño real con Marina
1. MVP inicial: cotizador con IA híbrida y panel básico.
2. Prueba real de Marina Dayenoff (fundadora): anotó 4 hojas manuscritas con reglas reales del taller:
   - Bolsas apaisadas (más anchas que altas) y mínimo de 30 unidades.
   - 11 colores de friselina + multicolor (siempre con estampa blanca).
   - Múltiples variantes en un mismo pedido, combos egresados (40x50 + diploma) y servicio de fotógrafo.
   - Rinde real por rollo (30x40: 216, 40x50: 141, 45x65: 118), etapas duales (bolsas vs gráfica), bitácora de taller, calendario y planilla económica.
3. Iteración en Antigravity: se incorporaron todas las correcciones en la app final.
---
# 4. Acento en IA Híbrida y Seguridad
- IA Híbrida Resiliente: usa Gemini API (gemini-3.5-flash-lite) desde el servidor si hay API Key en .env, y cae automáticamente al motor inteligente local si no hay clave o cuota.
- Cero secretos en HTML/JS/localStorage: test automatizado escanea el build compilado (dist/) verificando 0 claves expuestas.
- Endurecimiento: validación estricta con Zod, cabeceras CSP, X-Frame-Options DENY, Rate Limiting (30 req/min) y subida segura de escudos (solo PNG/JPG/WEBP, bloquea SVG contra XSS).
---
# 5. Los 3 Módulos de la Solución
- Portal Escuelas & Cotizador: intérprete de texto libre con IA, configurador multi-variante, previsualizador apaisado/mochila y envío directo a WhatsApp.
- Panel Marina & Adri: etapas duales, rinde en rollos/tiras, control de taller (bitácora), planilla económica neta, calendario de recordatorios y redactor WhatsApp con IA.
- Tarifas & Seguridad: precios de venta e insumos editables + monitor de seguridad en vivo.
---
# 6. Demo en Vivo y Conclusión
Probamos la aplicación en tiempo real:
- Carga de un pedido complejo con IA híbrida.
- Vista previa apaisada y envío a WhatsApp.
- Panel de taller, planilla económica y verificación de seguridad.
```

---

## 3. Guion cronometrado para los 5 minutos (Zoom)

### Minuto 0:00 – 0:45 | Apertura y Contexto (Slides 1 y 2)
> *"Buenas noches. Continuando con el proyecto de Ecobolsas Corazón Mío del Módulo 1 —un emprendimiento real de Río Cuarto con 12 años haciendo bolsas de friselina en serigrafía para escuelas—, construimos un Studio de Pedidos y Cotizador con IA. El problema concreto que resolvemos es que hoy Marina y Adri ('la multi') cotizan y siguen todo manualmente por WhatsApp, recibiendo consultas incompletas y calculando a mano rinde de tela y costos."*

### Minuto 0:45 – 1:35 | Estrategia con Antigravity y Co-diseño con Marina (Slides 3 y 4)
> *"Elegimos Antigravity estratégicamente por tres razones: primero, trabajó directo sobre la carpeta del Módulo 1 leyendo nuestra Biblia de Marca y logos; segundo, nos permitió construir un backend proxy propio para no exponer claves en el navegador; y tercero, nos dio velocidad para iterar con la usuaria real. De hecho, anoche Marina probó la primera versión y me entregó 4 hojas escritas a mano con reglas reales de su taller —como que las bolsas son apaisadas, que manejan 11 colores más multicolor con estampa blanca, el rinde exacto por rollo y una planilla de rentabilidad— y pudimos incorporar todo eso en la app."*

### Minuto 1:35 – 2:20 | Arquitectura, IA Híbrida y Seguridad (Slide 5)
> *"Pusimos mucho acento en dos cosas técnicas: IA híbrida y seguridad. La app usa un servidor Node/Express como proxy: si tiene API Key de Gemini en el servidor, usa `gemini-3.5-flash-lite`; si no, activa un motor local de respaldo para no fallar nunca. Y en seguridad: cero claves en el HTML o JS compilado, validación con Zod, cabeceras CSP, rate limiting y bloqueo de archivos SVG al subir escudos para evitar XSS."*

### Minuto 2:20 – 4:30 | Demo en Vivo de la App (Slide 6 y 7 — cambiás a Chrome en `localhost:3000`)
1. **Portal Escuelas (45 s):** Tocá **Ejemplo 1** → **Interpretar pedido** → mostrá cómo separa *70 bolsas rojas 40×50 + 30 amarillas 30×40 + 10 mochilas 40×30*, el **previsualizador apaisado** y el botón **Enviar consulta a WhatsApp** (que además guarda el pedido).
2. **Panel Marina & Adri (45 s):** Mostrá las **etapas duales** (*Bolsas* y *Gráfica*), el cálculo automático de **rollos y tiras**, pasá rápido por **Control de Taller** (bitácora), **Planilla Económica** (*"Queda a Ecobolsas"*) y **Calendario & Recordatorios**.
3. **Tarifas & Seguridad (20 s):** Mostrá que los precios/insumos son editables y el tablero en vivo que confirma **0 claves expuestas**.

### Minuto 4:30 – 5:00 | Cierre
> *"El resultado es una herramienta usable hoy mismo por Marina y Adri, alineada con su identidad visual, pensada para conectarse con la automatización de WhatsApp y blindada en seguridad. Quedo atento a sus preguntas."*

---

## 4. Preguntas y observaciones probables de la profe (con respuestas listas)

1. **"¿Dónde está guardada la API Key de Gemini? ¿Se puede ver desde el navegador (F12)?"**
   - *Respuesta:* "No se puede ver desde el navegador. No usamos variables `VITE_` ni `localStorage`. La clave vive únicamente en `.env` del servidor Node.js, que actúa como proxy en `/api/ai/*`. Incluso tenemos un test automatizado (`npm test`) que escanea la carpeta compilada `dist/` para garantizar que no haya ninguna clave ni secreto embebido."

2. **"¿Qué pasa si la app corre sin API Key o si se cae la cuota de Google?"**
   - *Respuesta:* "Implementamos una arquitectura de **IA híbrida**: el backend intenta usar Gemini (`gemini-3.5-flash-lite`) con timeout de 12 segundos y validación de esquema `zod`; si no hay clave configurada o falla la API, conmuta automáticamente al motor de reglas local (`localFallback.js`) sin mostrar errores ni frenar la operación."

3. **"¿Qué pasa si un usuario sube un archivo malicioso en el escudo del colegio?"**
   - *Respuesta:* "En `fileSecurity.js` restringimos la carga únicamente a `PNG`, `JPG` y `WEBP` hasta 10 MB, verificamos la decodificación real, redimensionamos la vista previa a un máximo de 1600 px y **bloqueamos explícitamente archivos `.svg`** subidos por usuarios para prevenir ataques XSS."

4. **"¿Dónde se guardan los pedidos actualmente? ¿Qué pasa si abro la app en otra computadora?"**
   - *Respuesta:* "En esta etapa de MVP los pedidos y tarifas se persisten localmente en el navegador (`localStorage`) con opción de **Exportar e Importar respaldo en JSON** para no requerir una base de datos paga todavía. La arquitectura ya está separada con backend Express, así que el paso siguiente para producción multi-dispositivo es conectar una base como SQLite o PostgreSQL en el servidor."

5. **"¿Por qué dice 'sujeto a confirmación' y no envía el WhatsApp automáticamente sin abrir la app?"**
   - *Respuesta:* "Por dos motivos: primero, por criterio comercial de la marca (Marina siempre valida medidas y diseño antes de cerrar precio final); segundo, porque WhatsApp no permite envíos silenciosos desde web sin contratar la *WhatsApp Business Cloud API* oficial. El botón arma el mensaje completo con `wa.me` listo para apretar Enviar y a la vez deja registrado el pedido en el panel."

6. **"¿Qué validaciones automáticas corriste?"**
   - *Respuesta:* "Corrimos 4 pruebas automatizadas con el test runner nativo de Node (`node --test`): verificación de cabeceras de seguridad (`CSP`, `X-Frame-Options: DENY`, `nosniff`), validación de entradas inválidas (`400 Bad Request`) en `/api/ai/parse-order`, cumplimiento de reglas de marca en `/api/ai/draft-reply` y escaneo estático de `dist/`."
