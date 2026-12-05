// Corre antes de pintar (no es módulo): aplica la elección guardada. Sin elección, el CSS sigue al sistema.
try {
  const t = localStorage.getItem("tema");
  if (t === "claro" || t === "oscuro") document.documentElement.dataset.tema = t;
} catch {}
