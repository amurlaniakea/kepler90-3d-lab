// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Datos astrofísicos reales del sistema Kepler-90 (KOI-351).
 * Fuentes: Cabrera et al. (2014), Shallue & Vanderburg (2018 - descubrimiento de Kepler-90 i),
 * y archivo de exoplanetas de la NASA (NASA Exoplanet Archive).
 */

export const SCALE_CONSTANTS = {
  // 1 Unidad Astronómica (UA) = 120 unidades en la escena 3D de Three.js
  AU_TO_SCENE: 120,
  // Radio visual de la estrella Kepler-90 en unidades de escena
  STAR_VISUAL_RADIUS: 4.2,
  // Factor base para radios planetarios (1 R⊕ ≈ 0.36 unidades base antes de compresión)
  BASE_EARTH_RADIUS: 0.36
};

export const KEPLER_90_STAR = {
  id: 'star',
  name: 'Kepler-90 (KOI-351)',
  spectralType: 'G0V / F9V (Enana amarilla-blanca)',
  massSolar: 1.2,      // ~1.20 M☉
  radiusSolar: 1.2,    // ~1.20 R☉
  luminositySolar: 1.7, // ~1.70 L☉
  tempK: 6080,         // Temperatura efectiva en Kelvin
  distanceLy: 2790,    // Distancia aproximada desde la Tierra
  colorHex: 0xfff0c4,
  glowHex: 0xffb84d,
  description:
    'Estrella de secuencia principal ligeramente más caliente, grande y masiva que nuestro Sol. Alberga el primer sistema exoplanetario confirmado con 8 planetas en tránsito.'
};

export const HABITABLE_ZONE = {
  // Zona habitable conservadora/optimista estimada para L ≈ 1.7 L☉ (√1.7 ≈ 1.30)
  innerAU: 0.95,
  outerAU: 1.30,
  colorHex: 0x2ee585,
  opacity: 0.14
};

export const EARTH_REFERENCE = {
  name: 'Órbita Tierra (1.00 UA)',
  semiMajorAxisAU: 1.00,
  colorHex: 0x4da6ff
};

/**
 * Orden estricto de interior a exterior: b, c, i, d, e, f, g, h.
 * Nota: Júpiter equivale a ~11.21 R⊕.
 */
export const KEPLER_90_PLANETS = [
  {
    id: 'b',
    shortName: 'b',
    name: 'Kepler-90 b',
    type: 'Supertierra Rocosa',
    semiMajorAxisAU: 0.074,
    periodDays: 7.008,
    radiusEarth: 1.31,
    massEarthEst: '~2.3 M⊕',
    eqTempK: 1056,
    eccentricity: 0.01,
    inclinationDeg: 0.4,
    initialPhaseRad: 0.2,
    discoveryYear: '2013 (Kepler)',
    colorHex: 0xd97757,
    atmosphereHex: 0xff9e7d,
    hasRings: false,
    description:
      'El mundo más interno del sistema. Completa una órbita en apenas 7 días terrestres a una distancia 5 veces menor que Mercurio del Sol, sufriendo temperaturas superficiales superiores a 780 °C.'
  },
  {
    id: 'c',
    shortName: 'c',
    name: 'Kepler-90 c',
    type: 'Supertierra Rocosa',
    semiMajorAxisAU: 0.089,
    periodDays: 8.719,
    radiusEarth: 1.19,
    massEarthEst: '~1.8 M⊕',
    eqTempK: 981,
    eccentricity: 0.01,
    inclinationDeg: 0.3,
    initialPhaseRad: 1.5,
    discoveryYear: '2013 (Kepler)',
    colorHex: 0xc98a6b,
    atmosphereHex: 0xe6a88a,
    hasRings: false,
    description:
      'El planeta más pequeño del sistema Kepler-90, apenas un 19 % más ancho que la Tierra. Mantiene una resonancia orbital cercana a 5:4 con el planeta interior Kepler-90 b.'
  },
  {
    id: 'i',
    shortName: 'i',
    name: 'Kepler-90 i',
    type: 'Supertierra Rocosa',
    semiMajorAxisAU: 0.115, // Rango observado ~0.107 - 0.12 UA
    periodDays: 14.449,
    radiusEarth: 1.32,
    massEarthEst: '~2.5 M⊕',
    eqTempK: 709,
    eccentricity: 0.02,
    inclinationDeg: 0.8,
    initialPhaseRad: 2.9,
    discoveryYear: '2017 (Google AI)',
    colorHex: 0xff5e7e,
    atmosphereHex: 0xff8fa3,
    hasRings: false,
    description:
      'Descubierto en diciembre de 2017 por Christopher Shallue y Andrew Vanderburg entrenando una red neuronal convolucional de Google con datos del telescopio Kepler. Su hallazgo igualó el récord de 8 planetas del Sistema Solar.'
  },
  {
    id: 'd',
    shortName: 'd',
    name: 'Kepler-90 d',
    type: 'Minineptuno',
    semiMajorAxisAU: 0.32,
    periodDays: 59.737,
    radiusEarth: 2.87,
    massEarthEst: '~8.5 M⊕',
    eqTempK: 518,
    eccentricity: 0.02,
    inclinationDeg: 0.2,
    initialPhaseRad: 4.1,
    discoveryYear: '2013 (Kepler)',
    colorHex: 0x38bdf8,
    atmosphereHex: 0x7dd3fc,
    hasRings: false,
    description:
      'Primer planeta de envoltura volátil del sistema. Con casi tres veces el radio de la Tierra, marca la transición desde las supertierras rocosas interiores hacia los mundos gaseosos.'
  },
  {
    id: 'e',
    shortName: 'e',
    name: 'Kepler-90 e',
    type: 'Minineptuno',
    semiMajorAxisAU: 0.42,
    periodDays: 91.939,
    radiusEarth: 2.66,
    massEarthEst: '~7.5 M⊕',
    eqTempK: 448,
    eccentricity: 0.01,
    inclinationDeg: 0.1,
    initialPhaseRad: 0.9,
    discoveryYear: '2013 (Kepler)',
    colorHex: 0x2dd4bf,
    atmosphereHex: 0x5eead4,
    hasRings: false,
    description:
      'Minineptuno situado en una órbita similar a la de Mercurio en nuestro Sistema Solar (~0.39 UA). Probablemente posee una gruesa atmósfera de hidrógeno y helio sobre un núcleo helado-rocoso.'
  },
  {
    id: 'f',
    shortName: 'f',
    name: 'Kepler-90 f',
    type: 'Minineptuno',
    semiMajorAxisAU: 0.48,
    periodDays: 124.914,
    radiusEarth: 2.88,
    massEarthEst: '~8.6 M⊕',
    eqTempK: 415,
    eccentricity: 0.01,
    inclinationDeg: 0.2,
    initialPhaseRad: 5.2,
    discoveryYear: '2013 (Kepler)',
    colorHex: 0x6366f1,
    atmosphereHex: 0x818cf8,
    hasRings: false,
    description:
      'El tercero de los minineptunos intermedios. Forma junto con los planetas d y e un trío muy empaquetado con fuertes interacciones gravitatorias y variaciones en los tiempos de tránsito (TTV).'
  },
  {
    id: 'g',
    shortName: 'g',
    name: 'Kepler-90 g',
    type: 'Gigante Gaseoso (tipo Saturno)',
    semiMajorAxisAU: 0.71,
    periodDays: 210.607,
    radiusEarth: 8.1,
    massEarthEst: '~15–45 M⊕',
    eqTempK: 340,
    eccentricity: 0.03,
    inclinationDeg: 0.15,
    initialPhaseRad: 2.1,
    discoveryYear: '2013 (Kepler)',
    colorHex: 0xfbbf24,
    atmosphereHex: 0xfde68a,
    hasRings: true,
    description:
      'Gigante gaseoso comparable en tamaño a Saturno (~8.1 R⊕) orbitando a la distancia equivalente de Venus (~0.72 UA). Muestra fuertes variaciones de tiempo de tránsito debido al tirón gravitatorio de Kepler-90 h.'
  },
  {
    id: 'h',
    shortName: 'h',
    name: 'Kepler-90 h',
    type: 'Gigante Gaseoso (tipo Júpiter)',
    semiMajorAxisAU: 1.01,
    periodDays: 331.601,
    radiusEarth: 11.3,
    massEarthEst: '~200–380 M⊕ (~0.8–1.2 M♃)',
    eqTempK: 292,
    eccentricity: 0.01,
    inclinationDeg: 0.05,
    initialPhaseRad: 3.7,
    discoveryYear: '2013 (Kepler)',
    colorHex: 0xf97316,
    atmosphereHex: 0xfdba74,
    hasRings: false,
    description:
      'El gigante joviano exterior del sistema. Orbita a 1.01 UA (prácticamente la misma distancia Tierra-Sol) y se encuentra dentro del borde interno de la Zona Habitable, donde hipotéticas exolunas podrían albergar agua líquida.'
  }
];
