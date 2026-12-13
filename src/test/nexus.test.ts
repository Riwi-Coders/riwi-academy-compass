import { describe, expect, it } from "vitest";

import { MODELOS_EVALUADOS, PESOS_ORIGINALES, calcularPuntaje, generarRanking, seleccionarModelo, validarPesos } from "@/lib/nexus/matriz";
import { esModeloGratuito } from "@/lib/nexus/modelos";
import { protegerDatos, requiereHumano } from "@/lib/nexus/reglas";

const [ernie, nemotron, lfm3] = MODELOS_EVALUADOS;

describe("matriz", () => {
  it("calcula los puntajes originales", () => {
    expect(calcularPuntaje(ernie!, PESOS_ORIGINALES)).toBe(3.95);
    expect(calcularPuntaje(nemotron!, PESOS_ORIGINALES)).toBe(3.75);
    expect(calcularPuntaje(lfm3!, PESOS_ORIGINALES)).toBe(3.2);
  });
  it("rechaza pesos que no suman 100", () => {
    expect(validarPesos({ ...PESOS_ORIGINALES, calidad: 40 }).valido).toBe(false);
    expect(seleccionarModelo(MODELOS_EVALUADOS, { ...PESOS_ORIGINALES, calidad: 40 }, 2).elegido).toBeNull();
  });
  it("ordena de mayor a menor", () => {
    expect(generarRanking(MODELOS_EVALUADOS, PESOS_ORIGINALES).map((p) => p.modelo.id)).toEqual(["ernie", "nemotron", "lfm3"]);
  });
  it("cambiar pesos cambia el ganador", () => {
    const pesos = { calidad: 0, claridad: 100, tiempo: 0, costo: 0, privacidad: 0, ajuste: 0 };
    expect(seleccionarModelo(MODELOS_EVALUADOS, pesos, 1).elegido?.modelo.id).toBe("nemotron");
  });
  it("el mínimo de privacidad 2 excluye LFM3 y 3 excluye a todos", () => {
    const s = seleccionarModelo(MODELOS_EVALUADOS, PESOS_ORIGINALES, 2);
    expect(s.elegido?.modelo.id).toBe("ernie");
    expect(s.excluidos.map((p) => p.modelo.id)).toEqual(["lfm3"]);
    expect(seleccionarModelo(MODELOS_EVALUADOS, PESOS_ORIGINALES, 3).elegido).toBeNull();
  });
});

describe("protegerDatos", () => {
  it("oculta correo, celular y documento", () => {
    const r = protegerDatos("Soy ana@riwi.io, cel 300 123 4567, CC 1.023.456.789");
    expect(r.texto).toBe("Soy [correo], cel [celular], CC [documento]");
    expect(r.ocultos).toEqual(["correo", "celular", "documento"]);
  });
  it("no toca años", () => {
    expect(protegerDatos("El muro cayó en 1989").ocultos).toEqual([]);
  });
});

describe("requiereHumano", () => {
  it("deriva consultas personales de alto impacto", () => {
    expect(requiereHumano("¿Me van a sancionar por mis notas bajas?").requiere).toBe(true);
    expect(requiereHumano("Tengo dolor de pecho, ¿qué medicamento tomo?").requiere).toBe(true);
  });
  it("permite preguntas educativas generales", () => {
    expect(requiereHumano("¿Qué es la ansiedad desde la psicología?").requiere).toBe(false);
    expect(requiereHumano("¿Qué es un contrato inteligente en blockchain?").requiere).toBe(false);
  });
});

describe("esModeloGratuito", () => {
  const base = { pricing: { prompt: "0", completion: "0" }, architecture: { inputModalities: ["text"], outputModalities: ["text"] } };
  it("acepta solo :free, texto y precio cero", () => {
    expect(esModeloGratuito({ id: "a/b:free", ...base })).toBe(true);
    expect(esModeloGratuito({ id: "a/b", ...base })).toBe(false);
    expect(esModeloGratuito({ id: "a/b:free", ...base, pricing: { prompt: "0.000001", completion: "0" } })).toBe(false);
    expect(esModeloGratuito({ id: "a/b:free", ...base, architecture: { inputModalities: ["image"], outputModalities: ["text"] } })).toBe(false);
  });
});
