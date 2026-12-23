import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createTheme, LoadingState, PanelData } from '@grafana/data';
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
};

describe('SimplePanel', () => {
  it('renders author and custom text, and hides series counter when disabled', () => {
    render(
      <SimplePanel
        options={baseOptions}
        data={emptyData}
        width={400}
        height={200}
        renderCounter={0}
        id={1}
        timeZone="browser"
        theme={createTheme()}
        onOptionsChange={jest.fn()}
        onChangeTimeRange={jest.fn()}
        eventBus={{} as never}
      />
    );

    expect(screen.getByText('Developed by Batuhan Utku Nalbant')).toBeInTheDocument();
    expect(screen.getByText('MIS 233 Demo')).toBeInTheDocument();
    expect(screen.queryByText(/Series count:/i)).not.toBeInTheDocument();
  });

  it('renders series counter when enabled', () => {
    render(
      <SimplePanel
        options={{ ...baseOptions, showSeriesCount: true, seriesCountSize: 'lg' }}
        data={{ ...emptyData, series: [{} as never, {} as never] }}
        width={400}
        height={200}
        renderCounter={0}
        id={1}
        timeZone="browser"
        theme={createTheme()}
        onOptionsChange={jest.fn()}
        onChangeTimeRange={jest.fn()}
        eventBus={{} as never}
      />
    );

    expect(screen.getByText('Series count: 2')).toBeInTheDocument();
  });
});
