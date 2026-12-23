import { PanelPlugin } from '@grafana/data';
import { SimpleOptions } from './types';
import { SimplePanel } from './components/SimplePanel';

export const plugin = new PanelPlugin<SimpleOptions>(SimplePanel).setPanelOptions((builder) => {
  return builder
    .addTextInput({
      path: 'text',
      name: 'Simple text option',
      description: 'Description of panel option',
      defaultValue: 'Default value of text input option',
    })
    .addBooleanSwitch({
      path: 'showSeriesCount',
      name: 'Show series counter',
      defaultValue: false,
    })
    .addRadio({
      path: 'seriesCountSize',
      defaultValue: 'sm',
      name: 'Series counter size',
      settings: {
        options: [
          { value: 'sm', label: 'Small' },
          { value: 'md', label: 'Medium' },
          { value: 'lg', label: 'Large' },
        ],
      },
      showIf: (config) => config.showSeriesCount,
    })
    .addBooleanSwitch({
      path: 'showSummaryStats',
      name: 'Show summary stats',
      description: 'Display latest, average, min, and max values from numeric series',
      defaultValue: true,
    })
    .addNumberInput({
      path: 'threshold',
      name: 'Alert threshold',
      description: 'Highlight status when selected metric exceeds this threshold',
      defaultValue: 80,
      showIf: (config) => config.showSummaryStats,
    })
    .addRadio({
      path: 'aggregation',
      name: 'Datasource aggregation',
      description: 'Metric used for threshold evaluation and headline readout',
      defaultValue: 'last',
      settings: {
        options: [
          { value: 'last', label: 'Latest' },
          { value: 'mean', label: 'Mean' },
          { value: 'max', label: 'Max' },
        ],
      },
      showIf: (config) => config.showSummaryStats,
    })
    .addBooleanSwitch({
      path: 'showTrend',
      name: 'Show trend indicator',
      description: 'Compare latest value against previous sample',
      defaultValue: true,
      showIf: (config) => config.showSummaryStats,
    })
    .addBooleanSwitch({
      path: 'enableWebSocket',
      name: 'Enable WebSocket stream',
      description: 'Subscribe to numeric live samples over WebSocket with datasource fallback',
      defaultValue: false,
    })
    .addTextInput({
      path: 'wsUrl',
      name: 'WebSocket URL',
      description: 'Example: wss://echo.websocket.org or local ws://localhost:8080',
      defaultValue: '',
      showIf: (config) => config.enableWebSocket,
    })
    .addBooleanSwitch({
      path: 'enableAiInsight',
      name: 'Enable AI anomaly insight',
      description: 'Compute statistical z-score anomaly risk and commentary from telemetry',
      defaultValue: true,
    });
});
