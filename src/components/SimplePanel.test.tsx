import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import {
  FieldConfigSource,
  FieldType,
  LoadingState,
  PanelData,
  PanelProps,
  toDataFrame,
} from '@grafana/data';
import { SimplePanel } from './SimplePanel';
import { SimpleOptions } from '../types';

const emptyData: PanelData = {
  state: LoadingState.Done,
  series: [],
  timeRange: {} as PanelData['timeRange'],
};

const baseOptions: SimpleOptions = {
  text: 'MIS 233 Demo',
  showSeriesCount: false,
  seriesCountSize: 'sm',
  showSummaryStats: true,
  threshold: 80,
  aggregation: 'last',
  showTrend: true,
  enableWebSocket: false,
  wsUrl: '',
};

const renderPanel = (overrides: Partial<PanelProps<SimpleOptions>> = {}) => {
  const props: PanelProps<SimpleOptions> = {
    id: 1,
    data: emptyData,
    title: 'Batuhan Panel',
    timeRange: {} as PanelProps<SimpleOptions>['timeRange'],
    timeZone: 'browser',
    options: baseOptions,
    fieldConfig: { defaults: {}, overrides: [] } as FieldConfigSource,
    transparent: false,
    width: 400,
    height: 200,
    renderCounter: 0,
    onOptionsChange: jest.fn(),
    onFieldConfigChange: jest.fn(),
    onChangeTimeRange: jest.fn(),
    replaceVariables: (v) => v,
    eventBus: {} as PanelProps<SimpleOptions>['eventBus'],
    ...overrides,
  };

  return render(<SimplePanel {...props} />);
};

describe('SimplePanel', () => {
  it('renders author and custom text, and hides series counter when disabled', () => {
    renderPanel();

    expect(screen.getByText('Developed by Batuhan Utku Nalbant')).toBeInTheDocument();
    expect(screen.getByText('MIS 233 Demo')).toBeInTheDocument();
    expect(screen.queryByText(/Series count:/i)).not.toBeInTheDocument();
  });

  it('renders series counter when enabled', () => {
    renderPanel({
      options: { ...baseOptions, showSeriesCount: true, seriesCountSize: 'lg' },
      data: {
        ...emptyData,
        series: [toDataFrame({ fields: [] }), toDataFrame({ fields: [] })],
      },
    });

    expect(screen.getByText('Series count: 2')).toBeInTheDocument();
  });

  it('computes summary stats, trend, and flags ALERT using selected aggregation', () => {
    const frame = toDataFrame({
      fields: [{ name: 'value', type: FieldType.number, values: [20, 50, 95] }],
    });

    renderPanel({
      options: { ...baseOptions, threshold: 80, aggregation: 'max', showTrend: true },
      data: { ...emptyData, series: [frame] },
      width: 500,
      height: 240,
    });

    expect(screen.getByText('ALERT')).toBeInTheDocument();
    expect(screen.getByText(/Active \(max\): 95 ↑/)).toBeInTheDocument();
    expect(screen.getByText('Latest: 95')).toBeInTheDocument();
    expect(screen.getByText('Avg: 55')).toBeInTheDocument();
    expect(screen.getByText('Min: 20')).toBeInTheDocument();
    expect(screen.getByText('Max: 95')).toBeInTheDocument();
    expect(screen.getByText('Source: Datasource')).toBeInTheDocument();
  });

  it('shows WebSocket status when enabled with an invalid URL and falls back to datasource', () => {
    const frame = toDataFrame({
      fields: [{ name: 'value', type: FieldType.number, values: [10, 20] }],
    });

    renderPanel({
      options: { ...baseOptions, enableWebSocket: true, wsUrl: 'http://invalid' },
      data: { ...emptyData, series: [frame] },
    });

    expect(screen.getByText('WebSocket status: disabled')).toBeInTheDocument();
    expect(screen.getByText('Source: Datasource')).toBeInTheDocument();
  });
});
