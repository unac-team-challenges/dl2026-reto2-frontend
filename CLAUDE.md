- Responde en español.
- No agregues `Co-Authored-By` ni "Generated with Claude Code" en commits o PRs.
- Nunca hagas `git push` a `main` o `develop`: todo entra por PR contra `develop`, con `Closes #N` y título `tipo(alcance): descripción`.
- Un agente puede aprobar y hacer merge de un PR, también de uno que escribió él, solo con autorización humana explícita para ese PR (en la conversación o como comentario en el PR). Esa autorización no vale para otro PR. Se anota en «Autorizado por» de la sección «Agente de IA» del PR.

## CI y PR

Cada PR corre estos checks (`.github/workflows/`):

- `lint-tipos-build`: `pnpm lint`, `tsc` y `vite build`.
- `playwright-sobre-build`: `pnpm exec playwright test construccion`. Sirve el build y comprueba que arranca, sin datos.
- `validar-titulo-pr`: el título cumple `tipo(alcance): descripción` (en `main`, `release: vX.Y.Z` o `fix(...)`).
- `etiquetar-conflicto`: pone la etiqueta `conflicto` si el PR choca con su base y la quita al resolverlo.

Antes de abrir el PR, corre en local: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` y `pnpm exec playwright test construccion`.

`pnpm test` y `pnpm e2e` (`e2e/humo.spec.ts`) usan cifras reales de `public/datos.json`, que no se versiona (D5): solo corren en local y no entran en CI. No agregues datos de la competencia, ni reales ni sintéticos, para que corran en CI.

Usa la plantilla `.github/pull_request_template.md`: `Closes #N`, «Cómo se probó», checklist y «Agente de IA».
