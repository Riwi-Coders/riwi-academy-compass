// Reglas responsables de NEXUS. Funciones puras: se usan en el navegador y en el servidor.

const CORREO = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Celular colombiano: 10 dígitos que empiezan por 3, con +57 opcional y separadores.
const CELULAR = /(?:\+?57[\s-]?)?\b3\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/g;
// Documento: 6 a 10 dígitos seguidos, o con puntos de miles (1.234.567).
const DOCUMENTO = /\b\d{1,3}(?:\.\d{3}){1,3}\b|\b\d{6,10}\b/g;

export type ResultadoProteccion = { texto: string; ocultos: string[] };

export function protegerDatos(texto: string): ResultadoProteccion {
  const ocultos: string[] = [];
  let limpio = texto;
  const reemplazar = (regex: RegExp, etiqueta: string) => {
    limpio = limpio.replace(regex, () => {
      if (!ocultos.includes(etiqueta)) ocultos.push(etiqueta);
      return `[${etiqueta}]`;
    });
  };
  reemplazar(CORREO, "correo");
  reemplazar(CELULAR, "celular");
  reemplazar(DOCUMENTO, "documento");
  return { texto: limpio, ocultos };
}

const TEMAS_SENSIBLES: Record<string, string[]> = {
  salud: ["salud", "enfermedad", "enferm", "síntoma", "sintoma", "medicamento", "dolor", "depresi", "ansiedad", "diagnóstico", "diagnostico", "embaraz"],
  legal: ["demanda", "demandar", "abogado", "contrato", "despido", "despedir", "denuncia", "legal", "tutela"],
  financiero: ["préstamo", "prestamo", "deuda", "crédito", "credito", "invertir", "inversión", "inversion", "beca", "pagar", "dinero", "impuesto"],
  calificaciones: ["nota", "notas", "calificaci", "reprob", "aprob", "promedio"],
  sanciones: ["sanción", "sancion", "sancionar", "plagio", "falta disciplinaria", "amonestaci"],
  permanencia: ["expuls", "retiro", "retirar", "permanencia", "salir de riwi", "dejar riwi", "continuar en riwi", "me sacan"],
  confidencial: ["contraseña", "contrasena", "confidencial", "privado", "secreto"],
};

// Marcas de que la persona pide algo sobre su propia situación.
const PERSONAL = /\b(mi|mis|me|yo|tengo|debo|deber[ií]a|puedo|estoy|soy|conmigo|m[ií]o|m[ií]a)\b/i;

export type ResultadoHumano = { requiere: boolean; temas: string[] };

export function requiereHumano(pregunta: string): ResultadoHumano {
  const texto = pregunta.toLowerCase();
  const temas = Object.entries(TEMAS_SENSIBLES)
    .filter(([, palabras]) => palabras.some((p) => texto.includes(p)))
    .map(([tema]) => tema);
  // Una pregunta educativa general ("¿qué es la ansiedad?") no se deriva; solo la personal.
  const esPersonal = PERSONAL.test(texto);
  return { requiere: temas.length > 0 && esPersonal, temas };
}

export type Aviso = { modelo: string; mensajes: string[] };

export function aviso(fuentes: string[], modelo: string): Aviso {
  const mensajes = [
    `Respuesta generada mediante inteligencia artificial por el modelo ${modelo}.`,
    fuentes.length > 0
      ? `Incluye ${fuentes.length} referencia(s) sugerida(s) por el modelo. NEXUS no tiene un mecanismo para verificarlas: compruébalas antes de usarlas.`
      : "El modelo no sugirió referencias. Contrasta la información con fuentes oficiales.",
    "Las respuestas pueden contener errores.",
  ];
  return { modelo, mensajes };
}

export function extraerFuentes(texto: string): string[] {
  const urls = texto.match(/https?:\/\/[^\s)\]>"']+/g) ?? [];
  return [...new Set(urls.map((u) => u.replace(/[.,;:]+$/, "")))];
}
