# 📱 01-chifa-cheng-xin-carta: Buscador Rápido de Carta (PWA)

Este directorio contiene el código fuente y los artefactos estáticos de la aplicación web progresiva (PWA) móvil diseñada para consultar la carta de Chifa Cheng Xin sin conexión a internet, protegida con contraseña mediante cifrado AES-256-GCM en cliente y optimizada para descubrimiento rápido por chips y código físico de carta.

---

## 📂 Estructura del Proyecto

* 🔐 [data/](./data/) — Datos de la carta cifrados (`carta.enc.json`) listos para publicación estática segura en GitHub Pages.
* 🖼️ [icons/](./icons/) — Iconos PNG requeridos (`192x192`, `512x512` y maskable) para instalación WebAPK en Android.
* 🛠️ [scripts/](./scripts/) — Utilidades de construcción (`encrypt_carta.mjs` para cifrar cambios de precios y `generate_icons.py` para regenerar iconos).
* 🌐 [index.html](./index.html) — Estructura mínima de pantalla de desbloqueo, buscador fijo y listado de resultados.
* 🎨 [styles.css](./styles.css) — Estilos mobile-first de alto contraste enfocados en lectura rápida.
* ⚡ [app.js](./app.js) — Descifrado Web Crypto, persistencia local offline, búsqueda tolerante a errores, chips combinables y sección adaptativa de frecuentes.
* 📦 [manifest.json](./manifest.json) — Manifiesto PWA en modo `standalone` para instalación en pantalla de inicio.
* 🔄 [sw.js](./sw.js) — Service Worker con precaché completa del shell y datos cifrados para operación offline.
* 🙈 [.gitignore](./.gitignore) — Exclusiones de Git para evitar subir archivos temporales o fuentes en texto plano.
