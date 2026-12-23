import React from 'react';
import { FieldType, PanelProps } from '@grafana/data';
import { css, cx } from '@emotion/css';
import { useStyles2, useTheme2 } from '@grafana/ui';
import { SimpleOptions } from '../types';

interface Props extends PanelProps<SimpleOptions> {}

interface SummaryMetrics {
  latest: number;
  avg: number;
  min: number;
  max: number;
}

const getStyles = () => ({
  wrapper: css`
    font-family: Open Sans;
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 16px;
    gap: 8px;
  `,
  author: css`
    font-size: 20px;
    font-weight: 600;
  `,
  customText: css`
    font-size: 14px;
    opacity: 0.9;
  `,
  meta: css`
    opacity: 0.85;
  `,
  statsRow: css`
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 13px;
    align-items: center;
  `,
  badge: css`
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 600;
    font-size: 12px;
  `,
});

const getCounterFontSize = (size: SimpleOptions['seriesCountSize']) => {
  switch (size) {
    case 'lg':
      return '20px';
    case 'md':
      return '16px';
    default:
      return '13px';
  }
};

const computeSummaryMetrics = (data: PanelProps<SimpleOptions>['data']): SummaryMetrics | null => {
  const values: number[] = [];

  for (const frame of data.series) {
    for (const field of frame.fields) {
      if (field.type === FieldType.number) {
        for (let i = 0; i < field.values.length; i++) {
          const val = field.values[i];
          if (typeof val === 'number' && Number.isFinite(val)) {
            values.push(val);
          }
        }
      }
    }
  }

  if (values.length === 0) {
    return null;
  }

  const latest = values[values.length - 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const sum = values.reduce((acc, v) => acc + v, 0);
  const avg = Number((sum / values.length).toFixed(2));

  return { latest, avg, min, max };
};

export const SimplePanel: React.FC<Props> = ({ options, data, width, height }) => {
  const styles = useStyles2(getStyles);
  const theme = useTheme2();
  const counterSize = getCounterFontSize(options.seriesCountSize);
  const summary = options.showSummaryStats ? computeSummaryMetrics(data) : null;
  const isAlert = summary !== null && summary.latest > options.threshold;
  const badgeColor = isAlert ? theme.colors.error.text : theme.colors.success.text;
  const badgeBg = isAlert ? theme.colors.error.transparent : theme.colors.success.transparent;

  return (
    <div
      className={cx(
        styles.wrapper,
        css`
          width: ${width}px;
          height: ${height}px;
        `
      )}
    >
      <div className={styles.author}>Developed by Batuhan Utku Nalbant</div>
      {options.text ? <div className={styles.customText}>{options.text}</div> : null}
      {options.showSeriesCount ? (
        <div
          className={cx(
            styles.meta,
            css`
              font-size: ${counterSize};
            `
          )}
        >
          Series count: {data.series.length}
        </div>
      ) : null}
      {summary ? (
        <div className={styles.statsRow}>
          <span className={styles.badge} style={{ color: badgeColor, backgroundColor: badgeBg }}>
            {isAlert ? 'ALERT' : 'OK'}
          </span>
          <span>Latest: {summary.latest}</span>
          <span>Avg: {summary.avg}</span>
          <span>Min: {summary.min}</span>
          <span>Max: {summary.max}</span>
        </div>
      ) : null}
    </div>
  );
};
