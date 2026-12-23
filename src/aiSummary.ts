import { AggregationMode } from './types';

export interface TelemetrySummary {
  latest: number;
  avg: number;
  min: number;
  max: number;
  trend: '↑' | '↓' | '→';
  sampleCount: number;
}

export interface AiInsight {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  anomalyScore: number;
  summary: string;
}

export const buildTelemetrySummary = (values: number[]): TelemetrySummary | null => {
  const valid = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) {
    return null;
  }

  const latest = valid[valid.length - 1];
  const prev = valid.length > 1 ? valid[valid.length - 2] : latest;
  const trend: TelemetrySummary['trend'] = latest > prev ? '↑' : latest < prev ? '↓' : '→';
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const sum = valid.reduce((acc, v) => acc + v, 0);
  const avg = Number((sum / valid.length).toFixed(2));

  return { latest, avg, min, max, trend, sampleCount: valid.length };
};

export const selectAggregatedValue = (summary: TelemetrySummary, mode: AggregationMode): number => {
  switch (mode) {
    case 'mean':
      return summary.avg;
    case 'max':
      return summary.max;
    default:
      return summary.latest;
  }
};

export const generateAiInsight = (
  values: number[],
  summary: TelemetrySummary,
  threshold: number,
  activeValue: number
): AiInsight => {
  const valid = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  const variance =
    valid.length > 1
      ? valid.reduce((acc, v) => acc + (v - summary.avg) ** 2, 0) / valid.length
      : 0;
  const stdDev = Math.sqrt(variance);
  const zScore = stdDev > 0 ? Math.abs(summary.latest - summary.avg) / stdDev : 0;
  const thresholdRatio = threshold !== 0 ? activeValue / threshold : 0;

  const rawScore = Math.min(100, Math.round(zScore * 25 + Math.max(0, thresholdRatio - 0.8) * 60));
  const anomalyScore = Number.isFinite(rawScore) ? rawScore : 0;

  if (activeValue > threshold || anomalyScore >= 70) {
    return {
      riskLevel: 'HIGH',
      anomalyScore,
      summary: `Threshold breach or elevated spike detected (z=${zScore.toFixed(1)}, spread=${(summary.max - summary.min).toFixed(1)}).`,
    };
  }

  if (anomalyScore >= 40) {
    return {
      riskLevel: 'MEDIUM',
      anomalyScore,
      summary: `Moderate volatility near threshold (avg=${summary.avg}, trend=${summary.trend}).`,
    };
  }

  return {
    riskLevel: 'LOW',
    anomalyScore,
    summary: `Series remains stable within expected bounds (avg=${summary.avg}, trend=${summary.trend}).`,
  };
};
