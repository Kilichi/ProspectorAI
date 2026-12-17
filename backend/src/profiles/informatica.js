import { etiquetasProgramacion } from './daw.js';

// Perfil amplio para DAW y SMR. Añade comercios y servicios informáticos:
// aumentan las candidatas, pero exigen revisar la actividad real con la IA.
export const informatica = {
  id: 'informatica',
  nombre: 'Informática general (DAW + SMR)',
  siglas: 'DAW o SMR',
  etiquetas: [
    ...etiquetasProgramacion.map(([clave, valores]) =>
      clave === 'office'
        ? [clave, [...valores, 'telecommunication', 'advertising_agency']]
        : clave === 'craft'
          ? [clave, [...valores, 'computer_repair', 'electronics_repair']]
          : [clave, valores],
    ),
    ['shop', ['computer']],
  ],
  criterio: `El campo interesDAW indica el interés para un alumno de DAW (desarrollo web) o de SMR (sistemas microinformáticos y redes).
Para interesDAW=true exige evidencia de al menos una de estas actividades: desarrollo de software o web (DAW); o montaje, instalación, reparación y mantenimiento de equipos informáticos, redes, servidores, soporte técnico, ciberseguridad, sistemas o telecomunicaciones (SMR). Indica en el motivo si encaja con DAW, con SMR o con ambos.
La etiqueta OSM solo identifica una candidata: no demuestra la actividad. Una agencia de publicidad solo interesa si ofrece desarrollo web; una reparación de electrónica solo si trata equipos informáticos o redes; un comercio solo si presta servicio técnico. Vender sin servicio técnico, marketing, SEO o gestión de contenidos no bastan. Si solo consta una actividad ajena, usa interesDAW=false; si no puedes determinarlo, usa null.`,
};
