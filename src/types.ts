type SeriesSize = 'sm' | 'md' | 'lg';
export type AggregationMode = 'last' | 'mean' | 'max';

export interface SimpleOptions {
  text: string;
  showSeriesCount: boolean;
  seriesCountSize: SeriesSize;
  showSummaryStats: boolean;
  threshold: number;
  aggregation: AggregationMode;
  showTrend: boolean;
  enableWebSocket: boolean;
  wsUrl: string;
  enableAiInsight: boolean;
}
