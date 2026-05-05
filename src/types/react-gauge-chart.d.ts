declare module 'react-gauge-chart' {
  import { FC } from 'react';

  interface GaugeChartProps {
    id?: string;
    className?: string;
    style?: React.CSSProperties;
    animate?: boolean;
    animDelay?: number;
    animateDuration?: number;
    nrOfLevels?: number;
    percent?: number;
    arcPadding?: number;
    arcWidth?: number;
    cornerRadius?: number;
    colors?: string[];
    textColor?: string;
    needleColor?: string;
    needleBaseColor?: string;
    hideText?: boolean;
    formatTextValue?: (value: string) => string;
    fontSize?: string;
    marginInPercent?: number;
  }

  const GaugeChart: FC<GaugeChartProps>;
  export default GaugeChart;
}
