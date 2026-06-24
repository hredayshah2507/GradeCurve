const calculateStatistics = (totals) => {
  if (!totals.length) {
    return {
      mean: 0,
      median: 0,
      mode: 0,
      standardDeviation: 0,
      variance: 0,
      highest: 0,
      lowest: 0,
      passPercentage: 0,
      count: 0,
    };
  }

  const sorted = [...totals].sort((a, b) => a - b);
  const n = sorted.length;

  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;

  let median;
  if (n % 2 === 0) {
    median = (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  } else {
    median = sorted[Math.floor(n / 2)];
  }

  const freq = {};
  let maxFreq = 0;
  let mode = sorted[0];
  sorted.forEach((v) => {
    freq[v] = (freq[v] || 0) + 1;
    if (freq[v] > maxFreq) {
      maxFreq = freq[v];
      mode = v;
    }
  });

  const variance = sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / n;
  const standardDeviation = Math.sqrt(variance);

  const highest = sorted[n - 1];
  const lowest = sorted[0];

  return {
    mean: Math.round(mean * 100) / 100,
    median: Math.round(median * 100) / 100,
    mode,
    standardDeviation: Math.round(standardDeviation * 100) / 100,
    variance: Math.round(variance * 100) / 100,
    highest,
    lowest,
    count: n,
  };
};

module.exports = { calculateStatistics };
