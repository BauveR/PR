// Aplica el tema antes de pintar para evitar el destello (archivo externo: la CSP no permite scripts inline)
;(function () {
  try {
    var saved = localStorage.getItem('pr-theme')
    var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.classList.toggle('dark', dark)
  } catch {
    // Sin acceso a localStorage: se queda el tema claro por defecto
  }
})()
