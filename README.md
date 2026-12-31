# Kepler-90 3D Lab — Simulador Exoplanetario Interactivo

Simulador web interactivo en 3D basado en **Three.js** del sistema **Kepler-90 (KOI-351)**, ubicado a ~2,790 años luz en la constelación de Draco. En diciembre de 2017, Kepler-90 se convirtió en el primer sistema exoplanetario confirmado con **8 planetas**, igualando en número a nuestro propio Sistema Solar.

---

## Arquitectura Astrofísica: Kepler-90 vs. Sistema Solar

Aunque ambos sistemas comparten una jerarquía arquitectónica similar —**planetas rocosos pequeños en el interior y gigantes gaseosos en el exterior**—, Kepler-90 es una versión extraordinariamente compacta: **sus 8 planetas orbitan dentro de la distancia que separa a la Tierra del Sol (~1.01 UA)**.

| Planeta | Tipo | Semieje Mayor (UA) | Periodo Orbital (días) | Radio ($R_\oplus$) | Descubrimiento |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Kepler-90 b** | Supertierra rocosa | 0.074 | 7.01 | 1.31 | 2013 (Kepler) |
| **Kepler-90 c** | Supertierra rocosa | 0.089 | 8.72 | 1.19 | 2013 (Kepler) |
| **Kepler-90 i** | Supertierra rocosa | 0.115 | 14.45 | 1.32 | **2017 (IA / Deep Learning)** |
| **Kepler-90 d** | Minineptuno | 0.320 | 59.74 | 2.87 | 2013 (Kepler) |
| **Kepler-90 e** | Minineptuno | 0.420 | 91.94 | 2.66 | 2013 (Kepler) |
| **Kepler-90 f** | Minineptuno | 0.480 | 124.91 | 2.88 | 2013 (Kepler) |
| **Kepler-90 g** | Gigante gaseoso | 0.710 | 210.61 | 8.10 | 2013 (Kepler) |
| **Kepler-90 h** | Gigante gaseoso | 1.010 | 331.60 | 11.30 | 2013 (Kepler) |

### Hitos Científicos Destacados
1. **El papel de la Inteligencia Artificial (Kepler-90 i):** Tras años de observación tradicional, el octavo planeta pasó desapercibido debido a su débil señal de tránsito. En 2017, Christopher Shallue y Andrew Vanderburg entrenaron una red neuronal convolucional con 15,000 señales del telescopio espacial Kepler, detectando el tránsito cada 14.45 días de Kepler-90 i.
2. **Estabilidad y Resonancias:** Debido a su proximidad mutua, los planetas experimentan intensas **Variaciones en el Tiempo de Tránsito (TTV)**, especialmente entre los gigantes exteriores **g** y **h**, lo que permite acotar sus masas mediante mecánica celeste.
3. **Zona Habitable (0.95 – 1.30 UA):** Dado que la estrella Kepler-90 es de tipo espectral G0/F9 (~1.2 $M_\odot$, ~1.7 $L_\odot$, 6080 K), su zona habitable es más amplia y lejana que la solar. El gigante gaseoso **Kepler-90 h** orbita justo en su borde interior (1.01 UA).

---

## Instalación y Ejecución en Local

El proyecto utiliza **ES Modules nativos** e `importmap` sin paso de compilación obligatorio, por lo que funciona directamente con cualquier servidor HTTP estático:

```bash
# 1. Clonar el repositorio
git clone [https://github.com/amurlaniakea/kepler90-3d-lab.git](https://github.com/amurlaniakea/kepler90-3d-lab.git)
cd kepler90-3d-lab

# 2. Levantar servidor local (opción Python)
python3 -m http.server 8080

# O mediante Vite (si tienes Node.js)
npm run dev
