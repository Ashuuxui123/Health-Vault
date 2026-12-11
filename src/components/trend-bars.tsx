import Svg, { Rect } from 'react-native-svg';

type Props = {
  /** Bar heights, 0 to 1, oldest first. */
  values: readonly number[];
  width: number;
  height: number;
  /** How many of the newest bars use the strong colour. */
  highlight: number;
  /** Bars before the highlight that are fully opaque in the light colour. */
  solidLight?: number;
  lightColor: string;
  strongColor: string;
  /** Opacity of the oldest bar; bars fade in from here up to the solid ones. */
  minOpacity?: number;
  maxOpacity?: number;
  barWidth?: number;
  minBarHeight?: number;
};

/** Small rising bar chart used on stat and provider cards. */
export function TrendBars({
  values,
  width,
  height,
  highlight,
  solidLight = 0,
  lightColor,
  strongColor,
  minOpacity = 0.25,
  maxOpacity = 0.58,
  barWidth = 2,
  minBarHeight = 2,
}: Props) {
  const n = values.length;
  const step = n > 1 ? (width - barWidth) / (n - 1) : 0;
  const faded = n - highlight - solidLight;

  return (
    <Svg width={width} height={height}>
      {values.map((v, i) => {
        const h = Math.max(minBarHeight, v * height);
        const strong = i >= n - highlight;
        const opacity =
          strong || i >= faded
            ? 1
            : minOpacity + ((maxOpacity - minOpacity) * i) / Math.max(1, faded - 1);
        return (
          <Rect
            key={i}
            x={i * step}
            y={height - h}
            width={barWidth}
            height={h}
            rx={barWidth / 2}
            fill={strong ? strongColor : lightColor}
            fillOpacity={opacity}
          />
        );
      })}
    </Svg>
  );
}
