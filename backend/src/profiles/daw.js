// Etiquetas comprobadas en taginfo de OpenStreetMap; ver ETIQUETAS_DESARROLLO.md.
// Varias son variantes poco frecuentes: amplían candidatas, no acreditan actividad.
export const etiquetasProgramacion = [
  ['office', ['it', 'software', 'web_design', 'web_development']],
  ['company', ['software', 'software_development', 'it', 'web_design']],
  ['consulting', ['software', 'it']],
  ['craft', ['computer']],
  ['industrial', ['software']],
];

export const daw = {
  id: 'daw',
  nombre: 'Desarrollo de Aplicaciones Web',
  siglas: 'DAW',
  // office=it incluye también soporte/hardware: la IA debe comprobar desarrollo.
  etiquetas: etiquetasProgramacion,
  criterio: `Para interesDAW=true exige evidencia de que la empresa desarrolla software: aplicaciones web, frontend/backend, aplicaciones móviles o multiplataforma, APIs, software a medida, productos SaaS, diseño y desarrollo web o programación de integraciones/ERP/CRM. Explica la relación con tareas formativas de DAW; una aplicación móvil por sí sola no demuestra que se utilicen tecnologías web.
La etiqueta office=it solo identifica una candidata informática: no demuestra programación. Venta/reparación de ordenadores, soporte, redes, telecomunicaciones, marketing, SEO o gestión de contenidos no bastan para recomendarla. Tampoco basta usar software, vender licencias o mencionar tecnologías sin ofrecer desarrollo. Si solo consta una actividad ajena al desarrollo, usa interesDAW=false; si no puedes determinar si desarrolla, usa null.`,
};
