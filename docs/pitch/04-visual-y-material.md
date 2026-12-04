# 04 · Visual, animaciones y material (fotos y videos del MVP)

## Reglas visuales (del taller, obligatorias)

Fuente: [`storytelling.md`](../evento/storytelling.md), diapositivas 11 y 12.

1. El título dice la conclusión, no el tema.
2. **Un solo color de acento** para lo que importa (los perfiles a llamar). El resto, en gris.
3. Nada de tortas ni gráficos 3D **en las diapositivas**. El 3D se ve en la demo en vivo y con un dato en la altura ([`../mvp/05-stack.md`](../mvp/05-stack.md)).
4. KPI legible en 3 segundos: nombre pequeño, cifra grande y variación con color (verde bueno, rojo malo).
5. Paleta segura para daltonismo. La misma paleta en el MVP y en las diapositivas.

## Animaciones

- **Constantes, pero con propósito:** cada animación revela el siguiente dato del argumento. Nada se mueve solo para adornar.
- Una sola transición en todo el pitch (por ejemplo, un fundido o un desplazamiento suave) y siempre con la misma duración.
- Construcción progresiva: la matriz aparece gris y luego se encienden P16, P11 y P17 en el color de acento.
- Las cifras de los KPI cuentan hacia arriba en menos de 1 segundo.
- **Prueba de seguridad:** el PDF de respaldo se tiene que entender sin animaciones.

## Material del MVP que hay que producir

| Material | Herramienta | Uso |
|---|---|---|
| Capturas de la vista 2D a 1920 × 1080 | `@playwright/test` (`page.screenshot`) desde el build | Diapositivas de solución y semifinal |
| Video corto de la demo (mover la capacidad y ver la lista) | Playwright con `video: 'on'`, o la grabación de pantalla del sistema | Plan B si la demo en vivo falla |
| Clip del relieve 3D girando de mayo a octubre (10 s) | Grabación de pantalla a 60 cuadros por segundo | Momento visual de la final |
| Terminal: un agente llama al MCP y recibe el plan (10 s) | Grabación de la terminal (por ejemplo `vhs` o `asciinema`, si se instalan) | Bloque de impacto |
| Video de la llamada | `scrcpy --record` | Plan B de la apertura ([`01`](01-apertura-llamada.md)) |
| Foto del equipo trabajando el sábado | Celular | Diapositiva final o redes, si la rúbrica valora el proceso |

Las capturas salen del mismo `datos.json` que la demo, así que las cifras coinciden.

## Herramienta de diapositivas (decisión del humano)

| Opción | A favor | En contra |
|---|---|---|
| PowerPoint o Google Slides exportado | Transición *Morph*, conocido, abre sin red si se exporta | Google Slides necesita internet si no se exporta |
| Slidev (diapositivas web) | Puede incrustar el MVP en vivo y anima con código | Una herramienta más que aprender antes del sábado |

En cualquiera de las dos: **PDF de respaldo** y los videos guardados en local, no en la nube.

## Lista de ensayo (viernes noche y sábado)

- [ ] Pitch completo cronometrado ≤ 7:00, tres veces seguidas.
- [ ] Apertura en vivo con `scrcpy` y también con el video de respaldo.
- [ ] Demo sin red (`unshare -rn` o en modo avión) en la laptop de la presentación.
- [ ] Las cifras de las diapositivas coinciden con las del MVP.
- [ ] Ya se insertó el resultado privado de Kaggle (vie 7:00 pm) en la diapositiva de prueba.
- [ ] Respaldo: PDF, videos y `dist/` en dos laptops y en una memoria USB.
- [ ] Respuestas cortas ensayadas ([`03`](03-jurado-y-lenguaje.md)).
