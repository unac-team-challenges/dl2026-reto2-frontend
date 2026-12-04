# 01 · Apertura: la llamada simulada (20–25 s)

## Por qué funciona

- El reto existe para **no molestar a quien no está interesado** ([`enunciado.md`](../reto-2/enunciado.md)). La llamada lo muestra en vez de explicarlo.
- Todo el jurado ha recibido una llamada así. Eso crea empatía en los primeros segundos.
- Es real en Perú: el cliente puede revocar su consentimiento de palabra, y BBVA recibió una multa de S/ 63 800 por insistir después de que un usuario pidiera no ser llamado (El Peruano, Gestión). **En el pitch se habla de la industria, no de un banco** ([`03`](03-jurado-y-lenguaje.md)).

## Guion (borrador)

| Seg. | Pantalla grande | Qué pasa |
|---|---|---|
| 0–3 | Pantalla del celular (espejo) con la llamada entrante: **"Banco Andino"** | Suena. Miras al público y contestas en altavoz |
| 3–15 | Igual, con subtítulos grandes | Voz: *"Buenas tardes, le llamamos de Banco Andino para ofrecerle un crédito de consumo preaprobado…"* Tú: *"Disculpe, estoy en una presentación. No me interesa, por favor no me vuelvan a llamar."* |
| 15–20 | La pantalla se congela y aparece un texto grande | **"Esta llamada no debió hacerse."** |
| 20–25 | Primera diapositiva | **"Cada llamada a quien no quiere cuesta tiempo, reputación y, desde 2026, multas."** De ahí al problema ([`02`](02-guion-7-min.md)) |

El texto exacto lo afina el humano. La frase "no me vuelvan a llamar" importa: es la revocación del consentimiento, y el MVP la registra (`consentimiento revocar`, [`../mvp/11-tres-versiones.md`](../mvp/11-tres-versiones.md)).

**Cierre en espejo** (último minuto): otra llamada, ahora a un cliente del perfil P16. Él dice *"justo lo estaba buscando"*. Puede ser un clip corto grabado.

## Montaje técnico

| Pieza | Herramienta | Nota |
|---|---|---|
| Espejo del celular en el proyector | **`scrcpy`** (ya instalado en la laptop), por USB | Sin red y con poca latencia. Solo Android. Con iPhone, usar el video del plan B |
| Quien llama | Un compañero desde su celular, con su número guardado como contacto "Banco Andino" en tu celular | Hace la voz del asesor. Practicar los tiempos |
| Disparo | El compañero llama cuando le haces una seña acordada | No depende de una app ni de internet, pero sí de la señal móvil |
| Subtítulos | Superpuestos en la diapositiva o en el video | En la sala, el audio del altavoz del celular puede no escucharse |

## Plan B (obligatorio)

1. **Video pregrabado** de la misma llamada (con `scrcpy --record llamada.mp4` y el audio limpio), incrustado en la primera diapositiva. Se lanza con una tecla.
2. **Regla:** si a 10 minutos de presentar no hay señal o el USB falla, se usa el video sin dudar.
3. Ensayo completo con el video y en vivo, cronometrado ([`04`](04-visual-y-material.md)).

## Qué no hacer

- No usar el nombre, el logo, los colores ni la música de un banco real. Tampoco la voz de alguien que no aceptó.
- No mostrar un número de teléfono real en pantalla: el contacto se guarda solo con el nombre.
- No pasar de 25 segundos: en un pitch de 7 minutos, cada segundo de la apertura se le quita a la solución.
- En la semifinal (solo diapositivas), usar solo el video, si se usa.
