type RagStage = { id: "pdf" | "chunks" | "search" | "answer"; title: string; text: string };
type RagFragment = { page: number; index: number; text: string };
type RagQuestion = { text: string; scores: number[]; cited: number | null; quote: string; answer: string };

export function clampStep(step: number, total: number): number {
  return Math.min(Math.max(Math.trunc(step) || 0, 0), total - 1);
}

export const ragStages: RagStage[] = [
  { id: "pdf", title: "PDF", text: "Se extrae el texto de cada página y se conserva su número." },
  { id: "chunks", title: "Fragmentos", text: "Cada página se divide en fragmentos que nunca mezclan dos páginas." },
  { id: "search", title: "Búsqueda", text: "La pregunta se compara con cada fragmento. Solo pasan los que alcanzan el umbral." },
  { id: "answer", title: "Respuesta", text: "El modelo responde con esa evidencia. Si no la hay, no se le consulta." },
];

export const ragThreshold = 0.55;

export const ragFragments: RagFragment[] = [
  {
    page: 3,
    index: 0,
    text: "Cláusula séptima. La Parte A puede terminar el contrato si avisa por escrito con 30 días de anticipación.",
  },
  {
    page: 3,
    index: 1,
    text: "Si la Parte A termina el contrato sin ese aviso, paga una penalidad equivalente a un mes de servicio.",
  },
  {
    page: 4,
    index: 0,
    text: "Cláusula octava. La Parte B entrega un informe de avance el último día hábil de cada mes.",
  },
  {
    page: 4,
    index: 1,
    text: "Cláusula novena. Ambas partes guardan reserva sobre los archivos que comparten durante el servicio.",
  },
];

export const ragQuestions: [RagQuestion, RagQuestion] = [
  {
    text: "¿Con cuánta anticipación debe avisar la Parte A para terminar el contrato?",
    scores: [0.81, 0.66, 0.44, 0.38],
    cited: 0,
    quote: "avisa por escrito con 30 días de anticipación",
    answer: "La Parte A debe avisar por escrito con 30 días de anticipación.",
  },
  {
    text: "¿Qué seguro cubre los daños a terceros?",
    scores: [0.41, 0.47, 0.36, 0.43],
    cited: null,
    quote: "",
    answer: "No encontré evidencia suficiente en los documentos seleccionados para responder.",
  },
];
