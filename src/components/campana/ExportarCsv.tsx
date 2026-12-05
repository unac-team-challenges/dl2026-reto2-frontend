import { invoke, isTauri } from "@tauri-apps/api/core";
import { useState } from "react";
import type { Campana } from "@/hooks/campana";
import { armarCsv } from "@/lib/csv";
import type { Datos } from "@/lib/datos";

type Exportado = { ruta: string; sha256: string };
type Estado = { ocupado?: boolean; ok?: Exportado; error?: string };

/** Arma el CSV en la web y la app de escritorio lo guarda en Descargas. Solo existe en la app de escritorio. */
export function ExportarCsv({ d, c }: { d: Datos; c: Campana }) {
  const [estado, setEstado] = useState<Estado>({});
  if (!isTauri()) return null;

  const exportar = async () => {
    setEstado({ ocupado: true });
    try {
      const texto = armarCsv(d.perfiles, d.formas[c.forma], d.clientes, c.nivel, c.gamma, c.capacidad);
      const ok = await invoke<Exportado>("exportar_lista", { texto });
      setEstado({ ok });
    } catch (e) {
      setEstado({ error: String(e) }); // armarCsv y el comando devuelven el error ya en español
    }
  };

  return (
    <div className="exportar" aria-live="polite">
      <button type="button" onClick={exportar} disabled={estado.ocupado}>
        Exportar lista para el marcador
      </button>
      {estado.ok && (
        <p>
          Guardada en <code>{estado.ok.ruta}</code>
          <br />
          SHA-256 <code style={{ overflowWrap: "anywhere" }}>{estado.ok.sha256}</code>
        </p>
      )}
      {estado.error && <p role="alert">{estado.error}</p>}
    </div>
  );
}
