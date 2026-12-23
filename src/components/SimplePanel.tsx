import React, { useEffect, useState } from 'react';
import { FieldType, PanelProps } from '@grafana/data';
import { css, cx } from '@emotion/css';
import { useStyles2, useTheme2 } from '@grafana/ui';
import { SimpleOptions } from '../types';
import {
  buildTelemetrySummary,
  generateAiInsight,
  selectAggregatedValue,
} from '../aiSummary';

interface Props extends PanelProps<SimpleOptions> {}

type WsStatus = 'disabled' | 'connecting' | 'connected' | 'disconnected' | 'error';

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
  wsMeta: css`
    font-size: 12px;
    opacity: 0.8;
  `,
  aiBox: css`
    font-size: 12px;
    padding: 6px 10px;
    border-radius: 4px;
    border: 1px solid rgba(128, 128, 128, 0.35);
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

const extractNumericValues = (data: PanelProps<SimpleOptions>['data']): number[] => {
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

  return values;
};

const parseNumericMessage = (raw: unknown): number | null => {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    const direct = Number(trimmed);
    if (trimmed !== '' && Number.isFinite(direct)) {
      return direct;
    }
    try {
      const parsed = JSON.parse(trimmed) as { value?: unknown };
      if (typeof parsed.value === 'number' && Number.isFinite(parsed.value)) {
        return parsed.value;
      }
    } catch {
      return null;
    }
  }
  return null;
};

export const SimplePanel: React.FC<Props> = ({ options, data, width, height }) => {
  const styles = useStyles2(getStyles);
  const theme = useTheme2();
  const trimmedWsUrl = options.wsUrl.trim();
  const wsConfigured =
    options.enableWebSocket &&
    (trimmedWsUrl.startsWith('ws://') || trimmedWsUrl.startsWith('wss://'));

  const [wsState, setWsState] = useState<{ url: string; status: WsStatus; samples: number[] }>({
    url: '',
    status: 'disabled',
    samples: [],
  });

  useEffect(() => {
    if (!wsConfigured) {
      return;
    }

    let active = true;
    const socket = new WebSocket(trimmedWsUrl);

    socket.onopen = () => {
      if (active) {
        setWsState((prev) => ({
          url: trimmedWsUrl,
          status: 'connected',
          samples: prev.url === trimmedWsUrl ? prev.samples : [],
        }));
      }
    };

    socket.onmessage = (event: MessageEvent) => {
      if (!active) {
        return;
      }
      const value = parseNumericMessage(event.data);
      if (value !== null) {
        setWsState((prev) => {
          const baseSamples = prev.url === trimmedWsUrl ? prev.samples : [];
          return {
            url: trimmedWsUrl,
            status: 'connected',
            samples: [...baseSamples.slice(-49), value],
          };
        });
      }
    };

    socket.onerror = () => {
      if (active) {
        setWsState((prev) => ({
          url: trimmedWsUrl,
          status: 'error',
          samples: prev.url === trimmedWsUrl ? prev.samples : [],
        }));
      }
    };

    socket.onclose = () => {
      if (active) {
        setWsState((prev) => ({
          url: trimmedWsUrl,
          status: 'disconnected',
          samples: prev.url === trimmedWsUrl ? prev.samples : [],
        }));
      }
    };

    return () => {
      active = false;
      socket.close();
    };
  }, [wsConfigured, trimmedWsUrl]);

  const wsStatus: WsStatus = !wsConfigured
    ? 'disabled'
    : wsState.url === trimmedWsUrl
      ? wsState.status
      : 'connecting';
  const activeWsSamples =
    wsConfigured && wsState.url === trimmedWsUrl ? wsState.samples : [];

  const counterSize = getCounterFontSize(options.seriesCountSize);
  const dsValues = extractNumericValues(data);
  const wsSummary = options.enableWebSocket ? buildTelemetrySummary(activeWsSamples) : null;
  const dsSummary = options.showSummaryStats ? buildTelemetrySummary(dsValues) : null;
  const activeValues = wsSummary ? activeWsSamples : dsValues;
  const summary = wsSummary ?? dsSummary;
  const sourceLabel = wsSummary ? 'WebSocket' : 'Datasource';
  const activeValue = summary ? selectAggregatedValue(summary, options.aggregation) : null;
  const isAlert = activeValue !== null && activeValue > options.threshold;
  const badgeColor = isAlert ? theme.colors.error.text : theme.colors.success.text;
  const badgeBg = isAlert ? theme.colors.error.transparent : theme.colors.success.transparent;
  const aiInsight =
    options.enableAiInsight && summary && activeValue !== null
      ? generateAiInsight(activeValues, summary, options.threshold, activeValue)
      : null;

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
          <span>
            Active ({options.aggregation}): {activeValue}
            {options.showTrend ? ` ${summary.trend}` : ''}
          </span>
          <span>Latest: {summary.latest}</span>
          <span>Avg: {summary.avg}</span>
          <span>Min: {summary.min}</span>
          <span>Max: {summary.max}</span>
          <span className={styles.wsMeta}>Source: {sourceLabel}</span>
        </div>
      ) : null}
      {aiInsight ? (
        <div className={styles.aiBox}>
          <strong>AI Risk: {aiInsight.riskLevel}</strong> (score {aiInsight.anomalyScore}/100) —{' '}
          {aiInsight.summary}
        </div>
      ) : null}
      {options.enableWebSocket ? (
        <div className={styles.wsMeta}>WebSocket status: {wsStatus}</div>
      ) : null}
    </div>
  );
};
