# VELARA MOTORS

Sitio web cinematográfico (prototipo) para un lote de automóviles premium. HTML, CSS y JavaScript estáticos, sin build.

- `index.html` · estructura y textos
- `estilo.css` · identidad visual (Midnight Navy, Silver Mist, Playfair Display, Montserrat)
- `app.js` · video por scroll, formulario y WhatsApp · `catalogo.js` · inventario, filtros y ficha
- `config.js` · **datos de contacto (DEMO)**: WhatsApp, correo del formulario, teléfono y dirección
- `inventario.js` · inventario de demostración (precios y kilometraje ficticios)

## Probar en local
```
python -m http.server 4173
```
y abrir http://localhost:4173

## Antes de usarlo de verdad
1. Reemplazar en `config.js` el WhatsApp, el correo, el teléfono y la dirección de demostración.
2. El primer envío del formulario (FormSubmit) manda un correo de activación al correo configurado: hay que pulsar "Activate" una vez.
3. Reemplazar las fotografías generadas por IA por fotos reales del inventario.
