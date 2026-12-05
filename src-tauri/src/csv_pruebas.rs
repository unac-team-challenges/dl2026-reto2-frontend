//! Pruebas del armado del CSV (`csv.rs`).

use super::*;

fn perfiles() -> Vec<String> {
    ["P01", "P02", "P03", "P04"].map(String::from).to_vec()
}
const FORMA: [f64; 4] = [2.0, 1.0, 0.5, 0.25];
const CLIENTES: [u32; 4] = [10, 20, 30, 40];

#[test]
fn ordena_por_tasa_y_parte_el_ultimo() {
    let csv = armar(&perfiles(), &FORMA, &CLIENTES, 0.2, 1.0, 0.2).unwrap();
    let filas: Vec<&str> = csv.lines().collect();
    assert_eq!(filas[0], "paso,perfil,parte,tasa,clientes_a_llamar");
    // media de la forma 0.65: tasa P01 = 0.2 · 2 / 0.65
    assert_eq!(filas[1], "1,P01,1.000000,0.615385,10");
    assert_eq!(filas[2], "2,P02,0.500000,0.307692,10");
    assert_eq!(filas[4], "4,P04,0.000000,0.076923,0");
    assert_eq!(filas.len(), 5);
}

#[test]
fn rechaza_entradas_malas_sin_panic() {
    let p = perfiles();
    assert!(armar(&p, &FORMA[..3], &CLIENTES, 0.2, 1.0, 0.2).is_err());
    assert!(armar(&[], &[], &[], 0.2, 1.0, 0.2).is_err());
    for cap in [-0.1, 1.5, f64::NAN] {
        assert!(armar(&p, &FORMA, &CLIENTES, 0.2, 1.0, cap).is_err());
    }
    assert!(armar(&p, &[1.0, -1.0, 1.0, 1.0], &CLIENTES, 0.2, 1.0, 0.2).is_err());
    assert!(armar(&p, &FORMA, &[0; 4], 0.2, 1.0, 0.2).is_err());
    assert!(armar(&p, &[0.0; 4], &CLIENTES, 0.2, 1.0, 0.2).is_err());
}

#[test]
fn escapa_comas_comillas_y_formulas() {
    assert_eq!(campo("P01"), "P01");
    assert_eq!(campo("a,\"b\""), "\"a,\"\"b\"\"\"");
    assert_eq!(campo("=1+1"), "'=1+1");
}
