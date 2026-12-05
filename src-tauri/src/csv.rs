//! Armado del CSV de la lista para el marcador. Función pura: se prueba sin Tauri ni ventana.

use nucleo::{plan, tasas};

/// CSV `paso,perfil,parte,tasa,clientes_a_llamar`, de mayor a menor tasa, con el núcleo nativo.
/// Valida antes de llamar al núcleo, que hace `assert!` y daría NaN con totales en cero.
pub fn armar(
    perfiles: &[String],
    forma: &[f64],
    clientes: &[u32],
    nivel: f64,
    gamma: f64,
    capacidad: f64,
) -> Result<String, String> {
    let n = perfiles.len();
    if n == 0 || forma.len() != n || clientes.len() != n {
        return Err(format!(
            "Se esperaba un valor por perfil: {n} perfiles, {} formas y {} conteos de clientes.",
            forma.len(),
            clientes.len()
        ));
    }
    if !(0.0..=1.0).contains(&capacidad) {
        return Err(format!("Capacidad fuera de [0, 1]: {capacidad}."));
    }
    let finitos = nivel.is_finite() && gamma.is_finite();
    if !finitos || forma.iter().any(|f| !f.is_finite() || *f < 0.0) {
        return Err("Nivel, γ y forma deben ser números finitos; la forma, no negativa.".into());
    }
    let t = tasas(forma, clientes, nivel, gamma);
    if t.iter().any(|v| !v.is_finite()) {
        return Err("No hay clientes con forma positiva: no se puede calcular la tasa.".into());
    }
    let mut csv = String::from("paso,perfil,parte,tasa,clientes_a_llamar\n");
    for (k, s) in plan(&t, clientes, capacidad).pasos.iter().enumerate() {
        let llamar = (s.parte * f64::from(clientes[s.perfil])).round();
        csv += &format!(
            "{},{},{:.6},{:.6},{llamar}\n",
            k + 1,
            campo(&perfiles[s.perfil]),
            s.parte,
            t[s.perfil]
        );
    }
    Ok(csv)
}

/// Entre comillas si trae coma, comilla o salto; con `'` delante si Excel lo leería como fórmula.
fn campo(v: &str) -> String {
    let pre = if v.starts_with(['=', '+', '-', '@']) {
        "'"
    } else {
        ""
    };
    let v = format!("{pre}{v}");
    if v.contains([',', '"', '\n', '\r']) {
        format!("\"{}\"", v.replace('"', "\"\""))
    } else {
        v
    }
}

#[cfg(test)]
#[path = "csv_pruebas.rs"]
mod pruebas;
