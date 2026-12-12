/* ===== DATOS DE NEBDEV =====
   Para agregar un juego: copiá un bloque en GAMES y completá los campos.
   - url: dejalo en "" hasta tener la dirección real (el botón queda como PRÓXIMAMENTE).
   - image: ruta a la captura, ej. "/assets/games/mi-juego.png" (se muestra sin filtros).
   - featured: true para mostrarlo en el Inicio. */
window.NEB = {
  GAMES: [
    { id: "flappy-rua", name: "FLAPPY RÚA", genre: "Arcade", status: "available", statusLabel: "Disponible",
      description: "Juego arcade que se juega directo en el navegador.",
      url: "https://flappy-rua.vercel.app/", image: "/assets/games/flappy-rua.jpg", featured: true, cta: "JUGAR" },
    { id: "osvaldino", name: "OSVALDINO", genre: "Arcade", status: "available", statusLabel: "Disponible",
      description: "Juego disponible para jugar en el navegador.",
      url: "https://osvaldino.vercel.app/", image: "/assets/games/osvaldino.jpg", featured: true, cta: "JUGAR" },
    { id: "pepegol", name: "PEPEGOL!", genre: "Deportes / Penales", status: "soon", statusLabel: "Próximamente",
      description: "Tanda de 5 penales: Joaquín Esquivel vs el arquero Pepeyo. Elegí una de las 5 zonas del arco, mirá si ataja o es gol y escuchá el relato.",
      url: "https://pepegol.vercel.app/", image: "/assets/games/pepegol.jpg", featured: true, cta: "JUGAR" }
  ],
  /* Información de la sección Sobre: editá estos campos */
  ABOUT: {
    name: "NEBDEV",
    role: "Desarrollador independiente de videojuegos",
    bio: "Creo videojuegos y experiencias interactivas. Me gusta el pixel art, los juegos arcade y las ideas simples bien ejecutadas. Esta web reúne mis juegos, proyectos y novedades.",
    tools: ["Python", "C++", "HTML / CSS / JS"],
    links: [
      { label: "TikTok @nebdev_", url: "https://www.tiktok.com/@nebdev_" }
    ],
    avatar: "/assets/nebdev.png" // ruta a tu imagen
  },
  /* Otros proyectos: { name, type, description, url } */
  PROJECTS: [],
  /* Novedades: { date: "AAAA-MM-DD" (opcional), title, text } — la más nueva primero */
  UPDATES: [
    { title: "Osvaldino ya está disponible", text: "Podés jugarlo desde el catálogo; se abre en una pestaña nueva." },
    { title: "Flappy Rúa ya está disponible", text: "Podés jugarlo desde el catálogo; se abre en una pestaña nueva." },
    { title: "Pepegol llega pronto", text: "Un juego de penales con relato: Joaquín Esquivel vs Pepeyo. Estará en pepegol.vercel.app." },
    { title: "Nace la web de NEBDEV", text: "Catálogo de juegos, proyectos y novedades en un solo lugar." }
  ]
};
