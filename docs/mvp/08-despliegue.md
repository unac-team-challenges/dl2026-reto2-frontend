# 08 · Despliegue

> Propuesta. Depende de D3 (plan B de escritorio) y D5 (qué datos se publican) en [`09-decisiones.md`](09-decisiones.md).

## Tres formas de ejecutarlo

| Dónde | Cómo | Para qué | Requisito |
|---|---|---|---|
| **Laptop, sin internet (sábado)** | `pnpm build` y luego `pnpm preview --host 127.0.0.1`, o abrir `dist/index.html` | Demo en vivo y construcción | Generar `datos.json` en casa; probar con `unshare -rn` |
| Ejecutable de escritorio (plan B) | Tauri 2: un AppImage o un `.exe` | Si el navegador de la sala falla o no se puede instalar nada | Construirlo el viernes y probarlo en la laptop de la demo |
| **Web pública en Vercel** (D3) | Sitio estático con el núcleo en WASM | Enlace en el pitch y en el portafolio | El repo pasa a público el vie después de las 7:00 pm (issue #39) y D5 decidido |
| **Descargables** (D3) | GitHub Releases: Tauri con `tauri-action` (AppImage y `.deb` para Linux, `.msi` para Windows) y la CLI/MCP con `cargo-dist` 0.34 (binarios e instaladores de una línea) | Personas y agentes, sin internet | Sin firma de código, Windows muestra el aviso de SmartScreen: se explica en la página de descarga |

## Orden recomendado

1. **Viernes:** con la rúbrica en mano, decidir el alcance (D1–D7). Dejar el esqueleto compilando y la prueba del núcleo en verde.
2. **Viernes, noche:** generar `datos.json`, hacer el build y probar sin red. Guardar `dist/` en dos laptops y en una memoria USB.
3. **Sábado, 9:00 am – 3:00 pm:** construir P0 y luego P1 con los mentores ([`04-diferenciacion.md`](04-diferenciacion.md)). Cortar a las 2:30 pm, hacer el build final y probar.
4. **Antes de presentar:** abrir desde `dist/` sin red. Si falla, usar el ejecutable de Tauri. Si también falla, la página actual de `mvp/generar.py` (ficha 700). Si todo falla, capturas en las diapositivas.

## Publicación web (solo con D5 decidido)

- **Datos publicables:** las tasas de los envíos ya son públicas en el repo. Los conteos por perfil, la historia por mes y los cuantiles vienen de los datos de la competencia. Las reglas de Kaggle limitan redistribuir los datos. **No está claro si 20 agregados cuentan como redistribución.** Opciones en D5.
- **Hosting estático:** GitHub Pages (gratis, en el mismo repo) o Vercel (vistas previas por PR). Ninguno necesita servidor.
- **Cabeceras:** CSP sin orígenes externos. Si se publica, la página se marca como demo con un banco ficticio.

## Lo que no se despliega

- Ningún backend ni base de datos.
- Ningún dato de clientes ni probabilidad por cliente.
- Ninguna clave de API: si entra un asistente de IA (P2), va sin conexión o con plantilla fija.
