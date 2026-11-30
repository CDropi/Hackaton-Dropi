# Hackatón Dropi — app web (solo frontend)

App de la Hackatón Dropi (del 4 al 14 de diciembre de 2026). Tiene dos
pestañas, sin inicio de sesión:

- **Reto:** banner hacia la landing con las reglas, la entrega por pasos
  (solución, cuestionario, video y aceptaciones) y, al final, los términos
  y la política de datos.
- **Cronograma:** los lives del bootcamp por YouTube y el grupo de WhatsApp.

El backend lo construye TI. Los servicios que la app usa están en
`src/lib/api.js`, con la ruta y los datos de cada uno.

## Instalar y correr

```bash
npm install
npm run dev
```

## Modo simulado y modo prueba

- **Modo simulado:** con `API.urlBase` vacía en `src/config.js`, la app
  guarda las entregas en el navegador (`src/lib/simulado.js`).
- **Modo prueba:** `PRUEBA` en `src/config.js` simula una fecha. Otra fecha
  sin tocar código: `?fecha=2026-12-14T13:30:00` al final de la URL. Se apaga
  solo el 4 de diciembre.

## Conectar con TI

1. Poner en `src/config.js` → `API.urlBase` la URL que entregue TI.
2. Definir con TI cómo se identifica a quien entrega y ajustar `API.sesion`.
3. Pedir a TI que autorice el dominio de la app en CORS (API y bucket S3).

## Estructura

```
src/
  config.js            ← API, fechas, cronograma, grupo de WhatsApp, modo prueba
  data/guia.js         ← guion del video, criterios del cuestionario y aceptaciones
  data/terminos.js     ← términos y condiciones (generado desde el Word de legal)
  data/politica.js     ← política de tratamiento de datos (generado desde el Word de legal)
  lib/api.js           ← servicios de TI (y desvío al modo simulado)
  lib/simulado.js      ← backend de prueba en el navegador
  lib/errores.js       ← códigos de error del contrato y sus mensajes
  pages/               ← App (las dos pestañas) y páginas legales
  views/reto/          ← formulario de entrega, video y resumen
  views/cronograma/    ← lives del bootcamp
  components/          ← piezas compartidas (logo, botón de volver, WhatsApp)
```

## Pendientes

- Cómo se identifica a quien entrega, ahora que no hay inicio de sesión.
- `CRONOGRAMA`: enlaces de YouTube y hora de fin de cada live.
- `ADJUNTOS_PERMITIDOS`: confirmar con TI.
- `WHATSAPP.enlace`: invitación al grupo de WhatsApp de participantes.
- Textos legales definitivos y sus fechas de vigencia.
