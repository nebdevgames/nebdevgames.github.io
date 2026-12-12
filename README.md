# NEBDEV — Web oficial

Sitio estático (HTML + CSS + JavaScript). Sin backend ni base de datos.

## Estructura
```
index.html            Inicio (/)
games/index.html      Catálogo (/games)
minigames/index.html  Minijuegos (/minigames)
canciones/index.html   Canciones (/canciones)
about/ projects/ updates/
css/style.css         Estilos y componentes
js/data.js            Juegos, proyectos y novedades (lo único que editás)
js/main.js            Cabecera, footer, tarjetas y sonido
assets/favicon.svg
```

## Ejecutar en local
Podés abrir `index.html` con doble clic (las rutas son relativas) o usar un servidor:
`python3 -m http.server 8000` y entrá a http://localhost:8000

## Publicar
- **Vercel:** subí la carpeta a GitHub e importala (o `npx vercel`). Incluye `vercel.json`.
- **Netlify / GitHub Pages (en raíz de dominio):** subí la carpeta tal cual.

## Agregar un juego
En `js/data.js`, copiá un bloque de `GAMES`. Completá `url` cuando exista (hasta entonces el botón dice PRÓXIMAMENTE) y `image` con la captura (ej. `/assets/games/mi-juego.png`). Las capturas se muestran sin filtros. Sin `image` se ve un marcador temporal.

## Sonido
Apagado por defecto. El botón SONIDO de la cabecera lo activa y la preferencia se guarda en el navegador.

## Fuente
Usa «Press Start 2P» desde Google Fonts, con fuente monoespaciada de respaldo. Para autohospedarla, descargá el archivo y agregá un `@font-face` en `css/style.css`.
