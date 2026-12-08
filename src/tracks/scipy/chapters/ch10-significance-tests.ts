import type { LessonChapter } from '@/engine/types';

export const CH10_SIGNIFICANCE_TESTS: LessonChapter = {
  id: 'scipy-10',
  trackId: 'scipy',
  order: 10,
  slug: 'significance-tests',
  title: 'Significance Tests',
  subtitle: 'Hypothesis testing in scipy.stats: two-sample t-tests, KS goodness-of-fit, skewness, kurtosis, and p-values.',
  estimatedMinutes: 15,
  visualizerId: 'significance',
  starterLabCode: `import numpy as np
from scipy.stats import ttest_ind, describe, normaltest

rng = np.random.default_rng(42)
v1 = rng.normal(loc=0.0, scale=1.0, size=80)
v2 = rng.normal(loc=0.6, scale=1.0, size=80)

stat = ttest_ind(v1, v2)
summary = describe(v1)
print(f"t = {stat.statistic:.4f}, p = {stat.pvalue:.4g}")
print("Summary nobs:", summary.nobs, "| mean:", round(float(summary.mean), 3))`,
  blocks: [
    {
      id: 'ch10-concept',
      type: 'concept',
      title: 'Quantifying Whether Two Samples Truly Differ',
      body: [
        'Two experimental runs rarely produce identical sample means purely due to random noise. `scipy.stats` turns raw sample arrays into formal hypothesis tests with test statistics and two-tailed `p-values`.',
        'A small `p-value` (typically `p <= 0.05`) means seeing a difference at least this extreme purely by chance under the null hypothesis (`H0: equal means / distributions`) is unlikely—so we reject `H0`.',
      ],
      bullets: [
        '`ttest_ind(a, b)` — Independent two-sample t-test (`equal_var=False` runs Welch’s t-test)',
        '`kstest(sample, "norm")` — Kolmogorov-Smirnov test comparing sample distribution against a reference CDF',
        '`describe(sample)` — Returns `nobs`, `minmax`, `mean`, `variance`, `skewness`, and `kurtosis`',
        '`skew(x)`, `kurtosis(x)`, `normaltest(x)` — Shape diagnostics and D’Agostino-Pearson normality test',
      ],
    },
    {
      id: 'ch10-viz',
      type: 'visualizer',
      visualizerId: 'significance',
      title: "Welch's t-Test & p-Value Lab",
    },
    {
      id: 'ch10-formula',
      type: 'formula',
      label: 'DECISION RULE • ALPHA THRESHOLD (0.05)',
      expression: 'p <= 0.05  →  Reject H0 (statistically significant)   |   p > 0.05  →  Fail to reject H0',
      explanation:
        'A smaller `p-value` indicates stronger evidence against the null hypothesis—never that the probability of `H0` being true is `0.05`.',
    },
    {
      id: 'ch10-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch10-pvalue-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • INTERPRETING P-VALUES',
        prompt:
          'Running `ttest_ind(control, treatment)` returns `statistic = -2.84, pvalue = 0.0052`. At significance threshold `alpha = 0.05`, what is the sound statistical conclusion?',
        options: [
          'Reject the null hypothesis H0 — the observed difference between sample means is unlikely due to random sampling noise alone',
          'Fail to reject H0 — because the t-statistic is negative',
          'Conclude both groups must follow identical normal distributions',
        ],
        correctOptionIndex: 0,
        hints: [
          'Compare `pvalue = 0.0052` against `alpha = 0.05`.',
          'The sign of `t` (`-2.84`) simply indicates `mean(control) < mean(treatment)`, not insignificance.',
          'Since `0.0052 <= 0.05`, we reject the null hypothesis of equal means.',
        ],
        explanation:
          'At `alpha = 0.05`, `p = 0.0052 <= 0.05` justifies rejecting `H0`. Negative `t` only reflects direction (`control < treatment`).',
        xpReward: 25,
      },
    },
    {
      id: 'ch10-code',
      type: 'challenge',
      challenge: {
        id: 'ch10-ttest-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • T-TEST & DESCRIBE SUMMARY',
        prompt:
          'Run `res = ttest_ind(a, b)` on the two sample arrays below, store `p_val = float(res.pvalue)`, and store `stats_summary.nobs` in `sample_count`.',
        starterCode: `import numpy as np
from scipy.stats import ttest_ind, describe

a = np.array([12.1, 12.5, 11.9, 12.4, 12.2, 12.0])
b = np.array([15.2, 15.8, 15.1, 15.6, 15.4, 15.3])

res = ttest_ind(a, b)
stats_summary = describe(a)

p_val = float(res.pvalue)
sample_count = int(stats_summary.nobs)
print(f"p = {p_val:.6e}, nobs = {sample_count}")`,
        verifyCode: `assert sample_count == 6, f"Expected 6 observations, got {sample_count}"
assert p_val < 1e-6, f"Expected highly significant p < 1e-6, got {p_val}"`,
        hints: [
          '`ttest_ind(a, b)` returns an object with `.statistic` and `.pvalue`.',
          '`describe(a)` exposes `.nobs`, `.mean`, `.variance`, `.skewness`, and `.kurtosis`.',
          'Extract `p_val = float(res.pvalue)` and `sample_count = int(stats_summary.nobs)`.',
        ],
        explanation:
          '`ttest_ind` confirms a strong separation (`p < 1e-6`), and `describe(a).nobs` reports `6` observations.',
        xpReward: 40,
      },
    },
  ],
};
