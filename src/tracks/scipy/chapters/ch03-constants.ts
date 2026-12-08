import type { LessonChapter } from '@/engine/types';

export const CH03_CONSTANTS: LessonChapter = {
  id: 'scipy-03',
  trackId: 'scipy',
  order: 3,
  slug: 'constants',
  title: 'SciPy Constants',
  subtitle: 'Exact SI prefixes, binary memory factors, and CODATA physical constants in one unit-consistent module.',
  estimatedMinutes: 10,
  visualizerId: 'constants',
  starterLabCode: `from scipy import constants

print("1 yobi byte:", constants.yobi)
print("4 mebibytes in bytes:", 4 * constants.mebi)
print("1 atm in Pascals:", constants.atm)
print("Planck h (J*s):", constants.h)`,
  blocks: [
    {
      id: 'ch03-concept',
      type: 'concept',
      title: 'Everything Converts Back to SI Base Units',
      body: [
        'Hardcoding conversion numbers like `3.14159` or `6.626e-34` invites rounding drift and unit bugs. `scipy.constants` anchors physical, metric, binary, mass, time, pressure, and energy constants to internationally standardized CODATA values.',
        'Every conversion constant in `scipy.constants` returns the factor needed to convert that unit into its SI base equivalent (meters, kilograms, seconds, Pascals, Joules, bytes).',
      ],
      bullets: [
        'Metric prefixes scale powers of 10: `kilo` (10³), `mega` (10⁶), `milli` (10⁻³), `micro` (10⁻⁶)',
        'Binary prefixes scale powers of 2: `kibi` (1024), `mebi` (1024²), `gibi` (1024³)',
        'Physical domains map straight to SI: `constants.atm` → Pa, `constants.eV` → J, `constants.mph` → m/s',
      ],
    },
    {
      id: 'ch03-viz',
      type: 'visualizer',
      visualizerId: 'constants',
      title: 'SI & CODATA Unit Calculator',
    },
    {
      id: 'ch03-formula',
      type: 'formula',
      label: 'UNIT INVARIANT • METRIC VS BINARY',
      expression: 'mega = 10⁶ = 1,000,000    vs.    mebi = 2²⁰ = 1,048,576',
      explanation:
        'Network bandwidth and storage marketing use base-10 metric prefixes (`mega`, `giga`), whereas OS memory pages and RAM sizes use base-2 IEC binary prefixes (`mebi`, `gibi`).',
    },
    {
      id: 'ch03-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch03-binary-prefix-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • BINARY VS METRIC',
        prompt:
          'You want to compute exact RAM allocation size in bytes for 2 mebibytes (`2 MiB = 2 * 1024²`). Which expression in `scipy.constants` produces the exact integer-valued float `2097152.0`?',
        options: [
          '2 * constants.mega',
          '2 * constants.mebi',
          '2 * constants.milli',
        ],
        correctOptionIndex: 1,
        hints: [
          'Metric prefixes end in `-a`/`-o` (powers of 10); IEC binary prefixes end in `-bi` (powers of 2).',
          '`mega` equals `1_000_000`, so `2 * constants.mega` gives `2_000_000`.',
          '`constants.mebi` equals `1024 ** 2 = 1_048_576`, so `2 * constants.mebi` gives `2_097_152`.',
        ],
        explanation:
          'IEC binary prefixes (`kibi`, `mebi`, `gibi`, `tebi`) represent exact powers of `1024`, matching hardware and operating-system memory math.',
        xpReward: 25,
      },
    },
    {
      id: 'ch03-code',
      type: 'challenge',
      challenge: {
        id: 'ch03-pressure-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • PRESSURE CONVERSION',
        prompt:
          'Using `scipy.constants`, convert `2.5` standard atmospheres into Pascals and assign the result to `pressure_pa`.',
        starterCode: `from scipy import constants

atmospheres = 2.5
pressure_pa = atmospheres * constants.atm
print("2.5 atm in Pa:", pressure_pa)`,
        verifyCode: `from scipy import constants as _c
assert 'pressure_pa' in globals(), "Define pressure_pa"
assert abs(pressure_pa - 2.5 * _c.atm) < 1e-3, f"Expected {2.5 * _c.atm}, got {pressure_pa}"`,
        hints: [
          'Import `constants` from `scipy`.',
          '`constants.atm` stores 1 standard atmosphere in Pascals (`101325.0`).',
          'Multiply `2.5 * constants.atm` and store it in `pressure_pa`.',
        ],
        explanation:
          'Multiplying any unit count by its `scipy.constants` factor yields the exact SI value in Pascals without magic numbers.',
        xpReward: 35,
      },
    },
  ],
};
