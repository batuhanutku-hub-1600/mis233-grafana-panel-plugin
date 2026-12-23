import React from 'react';
import { PanelProps } from '@grafana/data';
import { css, cx } from '@emotion/css';
import { useStyles2 } from '@grafana/ui';

interface SimpleOptions {}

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
  meta: css`
    font-size: 13px;
    opacity: 0.85;
  `,
});

export const SimplePanel: React.FC<Props> = ({ data, width, height }) => {
  const styles = useStyles2(getStyles);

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
      <div className={styles.meta}>Series count: {data.series.length}</div>
    </div>
  );
};
