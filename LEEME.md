# 808_bab3 — Guía Rápida de Administración y Publicación

Todo lo que necesitas cambiar en tu tienda vive en **un solo archivo**: `beats.json`.

---

## 1. Cómo cambiar tu número de WhatsApp y enlaces de Spotify

1. Abre el archivo `beats.json` con el Bloc de notas (o cualquier editor).
2. Busca la línea `"whatsapp": "5215500000000"`.
3. Cámbiala por tu número real **con código de país, sin espacios ni signos `+`** (en México es `521` + tus 10 dígitos, ejemplo: `"5215512345678"`).
4. En el bloque `"creditos"` puedes pegar los enlaces exactos de tus canciones en Spotify dentro de `"spotifyUrl"`.
5. Guarda el archivo.

---

## 2. Cómo cambiar precios

Dentro de `beats.json`, cada beat tiene su bloque `"precios"`:

```json
"precios": {
  "mp3": 450,
  "wav": 1150,
  "exclusiva": 5560
}
```

Solo cambia los números (sin signos de pesos ni comas) y guarda.

---

## 3. Cómo agregar o cambiar un beat nuevo

1. Exporta tu beat en **MP3 con tu tag de productor** (no subas tus WAV finales sin marca al sitio público).
2. Copia ese archivo `.mp3` dentro de la carpeta `audio/` (sin espacios ni tildes en el nombre, ejemplo: `mi-nuevo-beat.mp3`).
3. Abre `beats.json`, copia uno de los bloques dentro de `"beats": [ ... ]`, pégalo al final (poniendo una coma después del bloque anterior) y cambia sus datos:
   - `"id"`: identificador único sin espacios (ej. `"cielo-negro"`).
   - `"codigo"`: el código en la vitrina (ej. `"D1"`).
   - `"nombre"`: nombre del beat.
   - `"tipo"`: debe ser uno de estos para que funcionen los filtros: `"trap"`, `"reggaetón"`, `"phonk brasileño"`, `"guaracha"` o `"drill"`.
   - `"bpm"`: número de BPM.
   - `"tonalidad"`: por ejemplo `"Cm"` o `"F#m"`.
   - `"audio"`: `"audio/mi-nuevo-beat.mp3"`.
4. Guarda `beats.json`.

---

## 4. Cómo probar la tienda en tu computadora

Haz doble clic en `abrir_local.bat` y se abrirá automáticamente en tu navegador en `http://localhost:8778`.
*(Usamos este mini-servidor local porque los navegadores bloquean la lectura de `beats.json` si abres el archivo directo con `file://`, pero en GitHub Pages funciona automático).*

---

## 5. Cómo publicar tu tienda GRATIS en GitHub Pages (paso a paso)

1. Entra a **https://github.com** y crea una cuenta gratis (o inicia sesión).
2. Haz clic en el botón **"+"** (arriba a la derecha) → **New repository**.
3. Ponle nombre (por ejemplo `808-babe`), marca **Public** (obligatorio para que GitHub Pages sea gratis) y haz clic en **Create repository**.
4. Haz clic en **uploading an existing file**.
5. Arrastra todo el contenido de la carpeta `808-babe-store` (`index.html`, `licencia.html`, `tracker.html`, `styles.css`, `app.js`, `licencia.js`, `beats.json` y la carpeta `audio/`) — *no hace falta subir `abrir_local.bat`*.
6. Haz clic en **Commit changes**.
7. Ve a la pestaña **Settings** del repositorio → en el menú izquierdo entra a **Pages**.
8. En **Source** elige **Deploy from a branch**, selecciona la rama **main** y la carpeta **/ (root)**, y dale a **Save**.
9. Espera 1 o 2 minutos y recarga esa misma página: arriba aparecerá tu enlace público gratis (algo como `https://tu-usuario.github.io/808-babe/`), listo para poner en tu Instagram y WhatsApp.
