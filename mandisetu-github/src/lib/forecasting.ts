import { ForecastPoint, ForecastResult, HistoricalPricePoint } from '@/types';

const MIN_REQUIRED_POINTS = 10;

/**
 * Computes statistical short-term (7-day) and medium-term (15-day) price estimates
 * using Weighted Moving Average (WMA), Linear Regression slope, and residual standard deviation.
 * Never fabricates forecasts when historical series has fewer than MIN_REQUIRED_POINTS observations.
 */
export function buildStatisticalForecast(
  cropId: string,
  mandiId: string,
  history: HistoricalPricePoint[]
): ForecastResult {
  const n = history.length;

  if (n < MIN_REQUIRED_POINTS) {
    return {
      cropId,
      mandiId,
      sufficientData: false,
      dataPointsCount: n,
      minRequiredPoints: MIN_REQUIRED_POINTS,
      trend: 'Insufficient Data',
      confidence: 'N/A',
      confidenceScore: 0,
      pctChange7d: 0,
      pctChange15d: null,
      bestSellingWindow: 'Insufficient data for reliable prediction',
      methodology: `Requires at least ${MIN_REQUIRED_POINTS} historical trading days; only ${n} available.`,
      points7d: history.map((h) => ({
        date: h.date,
        actual: h.modal_price,
        isForecast: false,
      })),
      points15d: history.map((h) => ({
        date: h.date,
        actual: h.modal_price,
        isForecast: false,
      })),
      lastUpdated: history[n - 1]?.date ?? 'N/A',
    };
  }

  // Use last 14 observations for linear trend and 7-day moving average
  const windowSize = Math.min(14, n);
  const recent = history.slice(n - windowSize);
  const y = recent.map((p) => p.modal_price);

  // Ordinary least squares slope over recent window
  const meanX = (windowSize - 1) / 2;
  const meanY = y.reduce((acc, v) => acc + v, 0) / windowSize;
  let num = 0;
  let den = 0;
  for (let i = 0; i < windowSize; i++) {
    num += (i - meanX) * (y[i] - meanY);
    den += (i - meanX) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;

  // Residual std dev to estimate uncertainty band & confidence
  const residuals = y.map((val, i) => val - (meanY + slope * (i - meanX)));
  const variance = residuals.reduce((acc, r) => acc + r * r, 0) / Math.max(1, windowSize - 2);
  const stdDev = Math.sqrt(variance);
  const cv = meanY > 0 ? stdDev / meanY : 0.1; // coefficient of variation

  const latestPrice = history[n - 1].modal_price;
  const latestDate = new Date(history[n - 1].date + 'T00:00:00Z');

  // 5-day moving average on historical points
  const basePoints: ForecastPoint[] = history.map((pt, idx) => {
    const start = Math.max(0, idx - 4);
    const slice = history.slice(start, idx + 1);
    const ma = Math.round(slice.reduce((s, p) => s + p.modal_price, 0) / slice.length);
    return {
      date: pt.date,
      actual: pt.modal_price,
      movingAvg: ma,
      isForecast: false,
    };
  });

  // Dampen slope gradually over horizon (mean-reverting statistical guard)
  const buildHorizon = (days: number): ForecastPoint[] => {
    const pts = [...basePoints];
    for (let d = 1; d <= days; d++) {
      const nextDate = new Date(latestDate);
      nextDate.setUTCDate(latestDate.getUTCDate() + d);
      const damping = 1 / (1 + d * 0.045);
      const est = Math.max(300, Math.round(latestPrice + slope * d * damping));
      const band = Math.round(stdDev * Math.sqrt(d * 0.45) + est * 0.012);
      pts.push({
        date: nextDate.toISOString().slice(0, 10),
        estimated: est,
        lowerBound: Math.max(250, est - band),
        upperBound: est + band,
        isForecast: true,
      });
    }
    return pts;
  };

  const points7d = buildHorizon(7);
  const points15d = n >= 20 ? buildHorizon(15) : [];

  const est7 = points7d[points7d.length - 1].estimated ?? latestPrice;
  const pctChange7d = Number((((est7 - latestPrice) / latestPrice) * 100).toFixed(1));

  const est15 = points15d.length > 0 ? points15d[points15d.length - 1].estimated ?? latestPrice : null;
  const pctChange15d = est15 !== null ? Number((((est15 - latestPrice) / latestPrice) * 100).toFixed(1)) : null;

  let trend: ForecastResult['trend'] = 'Stable';
  if (pctChange7d >= 1.5) trend = 'Increasing';
  else if (pctChange7d <= -1.5) trend = 'Decreasing';

  // Confidence score from volatility (cv) & sample size
  const rawScore = Math.round(Math.max(42, Math.min(91, 88 - cv * 480 + (n >= 25 ? 6 : 0))));
  const confidence: ForecastResult['confidence'] =
    rawScore >= 75 ? 'High' : rawScore >= 58 ? 'Moderate' : 'Low';

  let bestSellingWindow = 'Days 2–4 (balanced arrival & stable price window)';
  if (trend === 'Increasing') {
    bestSellingWindow =
      n >= 20
        ? 'Days 6–10 (estimated upward momentum; monitor arrivals & storage shelf-life)'
        : 'Days 5–7 (estimated mild upward trend)';
  } else if (trend === 'Decreasing') {
    bestSellingWindow = 'Days 1–2 (sell earlier before projected softening)';
  }

  return {
    cropId,
    mandiId,
    sufficientData: true,
    dataPointsCount: n,
    minRequiredPoints: MIN_REQUIRED_POINTS,
    trend,
    confidence,
    confidenceScore: rawScore,
    pctChange7d,
    pctChange15d,
    bestSellingWindow,
    methodology: '5-day Moving Average + 14-day OLS Trend Regression with damped horizon & residual confidence band',
    points7d,
    points15d,
    lastUpdated: history[n - 1].date,
  };
}
