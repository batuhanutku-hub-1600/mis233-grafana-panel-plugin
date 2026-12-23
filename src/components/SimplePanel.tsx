import React from 'react';
import { PanelProps } from '@grafana/data';
import { css, cx } from '@emotion/css';
import { useStyles2 } from '@grafana/ui';
import { SimpleOptions } from '../types';

interface Props extends PanelProps<SimpleOptions> {}

const getStyles = () => ({
  wrapper: css`
    font-family: Open Sans;
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 16px;
  `,
  author: css`
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 8px;
  `,
  customText: css`
    font-size: 14px;
    margin-bottom: 8px;
    opacity: 0.9;
  `,
  meta: css`
    opacity: 0.85;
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

export const SimplePanel: React.FC<Props> = ({ options, data, width, height }) => {
  const styles = useStyles2(getStyles);
  const counterSize = getCounterFontSize(options.seriesCountSize);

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
    </div>
  );
};
