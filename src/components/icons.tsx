/**
 * Line and solid icons exported from the Figma Home frame (18:425).
 * Each icon draws in its Figma box; pass `size` to scale and `color` to recolor.
 */
import Svg, { G, Path } from 'react-native-svg';

import { Colors } from '@/constants/theme';

type IconProps = { size?: number; color?: string };

export function GridIcon({ size = 20, color = Colors.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M7.5 3.33333H5C4.07953 3.33333 3.33333 4.07953 3.33333 5V7.5C3.33333 8.42047 4.07953 9.16667 5 9.16667H7.5C8.42047 9.16667 9.16667 8.42047 9.16667 7.5V5C9.16667 4.07953 8.42047 3.33333 7.5 3.33333Z" fill={color} />
      <Path d="M15 3.33333H12.5C11.5795 3.33333 10.8333 4.07953 10.8333 5V7.5C10.8333 8.42047 11.5795 9.16667 12.5 9.16667H15C15.9205 9.16667 16.6667 8.42047 16.6667 7.5V5C16.6667 4.07953 15.9205 3.33333 15 3.33333Z" fill={color} />
      <Path d="M7.5 10.8333H5C4.07953 10.8333 3.33333 11.5795 3.33333 12.5V15C3.33333 15.9205 4.07953 16.6667 5 16.6667H7.5C8.42047 16.6667 9.16667 15.9205 9.16667 15V12.5C9.16667 11.5795 8.42047 10.8333 7.5 10.8333Z" fill={color} />
      <Path d="M15 10.8333H12.5C11.5795 10.8333 10.8333 11.5795 10.8333 12.5V15C10.8333 15.9205 11.5795 16.6667 12.5 16.6667H15C15.9205 16.6667 16.6667 15.9205 16.6667 15V12.5C16.6667 11.5795 15.9205 10.8333 15 10.8333Z" fill={color} />
    </Svg>
  );
}

export function BookmarkIcon({ size = 20, color = Colors.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M15 17.5L10 14.1667L5 17.5V4.16667C5 3.72464 5.17559 3.30072 5.48816 2.98816C5.80072 2.67559 6.22464 2.5 6.66667 2.5H13.3333C13.7754 2.5 14.1993 2.67559 14.5118 2.98816C14.8244 3.30072 15 3.72464 15 4.16667V17.5Z" fill={color} />
    </Svg>
  );
}

export function BellIcon({ size = 20, color = Colors.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M5 6.66667C5 5.34058 5.52678 4.06881 6.46447 3.13113C7.40215 2.19345 8.67392 1.66667 10 1.66667C11.3261 1.66667 12.5979 2.19345 13.5355 3.13113C14.4732 4.06881 15 5.34058 15 6.66667C15 12.5 17.5 14.1667 17.5 14.1667H2.5C2.5 14.1667 5 12.5 5 6.66667Z" fill={color} />
      <Path d="M8.58333 17.5C8.72282 17.7537 8.92787 17.9653 9.17708 18.1127C9.42628 18.26 9.71048 18.3378 10 18.3378C10.2895 18.3378 10.5737 18.26 10.8229 18.1127C11.0721 17.9653 11.2772 17.7537 11.4167 17.5" fill={color} />
    </Svg>
  );
}

export function SearchIcon({ size = 18, color = Colors.slateSearchIcon }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <G stroke={color} strokeWidth={1.62} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M13.5 8.25C13.5 11.1495 11.1495 13.5 8.25004 13.5C5.35054 13.5 3.00004 11.1495 3.00004 8.25C3.00004 5.3505 5.35054 3 8.25004 3C11.1495 3 13.5 5.3505 13.5 8.25Z" />
        <Path d="M15.75 15.75L12.525 12.525" />
      </G>
    </Svg>
  );
}

export function DocumentIcon({ size = 20, color = Colors.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="-2.43 -1.71 20 20" fill="none">
      <G stroke={color} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M10.5963 11.853H4.57967" />
        <Path d="M10.5963 8.36425H4.57967" />
        <Path d="M6.87558 4.88358H4.57975" />
        <Path d="M10.7567 0.625C10.7567 0.625 4.35917 0.628333 4.34917 0.628333C2.04917 0.6425 0.625 2.15583 0.625 4.46417V12.1275C0.625 14.4475 2.06 15.9667 4.38 15.9667C4.38 15.9667 10.7767 15.9642 10.7875 15.9642C13.0875 15.95 14.5125 14.4358 14.5125 12.1275V4.46417C14.5125 2.14417 13.0767 0.625 10.7567 0.625Z" />
      </G>
    </Svg>
  );
}

export function HospitalIcon({ size = 20, color = Colors.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="-1.04 -1.88 20 20" fill="none">
      <G stroke={color} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M3.95834 5.625V15.625M3.95834 5.625C3.95834 3.26833 3.95834 2.08917 4.69084 1.3575C5.4225 0.625001 6.60167 0.625001 8.95834 0.625001C11.315 0.625001 12.4942 0.625001 13.2258 1.3575C13.9583 2.08917 13.9583 3.26833 13.9583 5.625M3.95834 5.625C2.38667 5.625 1.60167 5.625 1.11334 6.11333C0.625002 6.60167 0.625002 7.38667 0.625002 8.95833V12.2917C0.625002 13.8633 0.625002 14.6483 1.11334 15.1367C1.60167 15.625 2.38667 15.625 3.95834 15.625M3.95834 15.625H13.9583M13.9583 15.625V5.625M13.9583 15.625C15.53 15.625 16.315 15.625 16.8033 15.1367C17.2917 14.6483 17.2917 13.8633 17.2917 12.2917V8.95833C17.2917 7.38667 17.2917 6.60167 16.8033 6.11333C16.315 5.625 15.53 5.625 13.9583 5.625" />
        <Path d="M8.95838 3.95833V7.29167M10.63 5.62083H7.29671M7.29171 13.125V15.625H10.625V13.125C10.625 12.683 10.4494 12.2591 10.1369 11.9465C9.82433 11.6339 9.4004 11.4583 8.95838 11.4583C8.51635 11.4583 8.09243 11.6339 7.77987 11.9465C7.4673 12.2591 7.29171 12.683 7.29171 13.125Z" />
      </G>
    </Svg>
  );
}

export function ChevronRightIcon({ size = 14, color = Colors.textSecondary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d="M5.25 10.5L8.75 7L5.25 3.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ScanIcon({ size = 24, color = Colors.blueAccent }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="-0.75 -2.62 24 24" fill="none">
      <G stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M21.75 10.2055H0.75" />
        <Path d="M19.8799 5.995V4.482C19.8799 2.421 18.2089 0.75 16.1469 0.75H14.9419" />
        <Path d="M2.6201 5.995V4.482C2.6201 2.421 4.2911 0.75 6.3531 0.75H7.5891" />
        <Path d="M19.8799 10.2045V14.2785C19.8799 16.3405 18.2089 18.0115 16.1469 18.0115H14.9419" />
        <Path d="M2.6201 10.2045V14.2785C2.6201 16.3405 4.2911 18.0115 6.3531 18.0115H7.5891" />
      </G>
    </Svg>
  );
}

const cloudArrow =
  'M11.4691 4.71902C11.5387 4.64918 11.6215 4.59376 11.7126 4.55595C11.8037 4.51814 11.9014 4.49868 12.0001 4.49868C12.0987 4.49868 12.1964 4.51814 12.2875 4.55595C12.3786 4.59376 12.4614 4.64918 12.5311 4.71902L15.5311 7.71902C15.6008 7.78875 15.6561 7.87154 15.6939 7.96265C15.7316 8.05376 15.751 8.15141 15.751 8.25002C15.751 8.34864 15.7316 8.44629 15.6939 8.5374C15.6561 8.62851 15.6008 8.71129 15.5311 8.78102C15.4613 8.85075 15.3786 8.90607 15.2874 8.94381C15.1963 8.98155 15.0987 9.00097 15.0001 9.00097C14.9015 9.00097 14.8038 8.98155 14.7127 8.94381C14.6216 8.90607 14.5388 8.85075 14.4691 8.78102L12.7501 7.06052V12.75C12.7501 12.9489 12.6711 13.1397 12.5304 13.2804C12.3897 13.421 12.199 13.5 12.0001 13.5C11.8012 13.5 11.6104 13.421 11.4697 13.2804C11.3291 13.1397 11.2501 12.9489 11.2501 12.75V7.06052L9.53107 8.78102C9.39024 8.92185 9.19923 9.00097 9.00007 9.00097C8.8009 9.00097 8.6099 8.92185 8.46907 8.78102C8.32824 8.64019 8.24912 8.44919 8.24912 8.25002C8.24912 8.05086 8.32824 7.85985 8.46907 7.71902L11.4691 4.71902Z';
const cloudShape =
  'M6.609 2.013C8.10822 0.720203 10.0204 0.00620777 12 0C16.035 0 19.3845 3 19.749 6.8685C22.137 7.206 24 9.2055 24 11.6595C24 14.3535 21.753 16.5 19.0305 16.5H5.6715C2.562 16.5 0 14.049 0 10.977C0 8.3325 1.899 6.1425 4.413 5.5875C4.6275 4.293 5.46 3.003 6.609 2.013ZM7.5885 3.1485C6.453 4.128 5.859 5.3085 5.859 6.2325V6.9045L5.1915 6.978C3.096 7.2075 1.5 8.928 1.5 10.977C1.5 13.1775 3.345 15 5.6715 15H19.0305C20.97 15 22.5 13.482 22.5 11.6595C22.5 9.8355 20.97 8.3175 19.0305 8.3175H18.2805V7.5675C18.282 4.2375 15.492 1.5 12 1.5C10.3798 1.50647 8.81526 2.09015 7.5885 3.1485Z';

/** Cloud with an up arrow (24 wide, 16.5 tall content centred in a square). */
export function CloudUploadIcon({ size = 24, color = Colors.blueAccent }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 -3 24 24" fill="none">
      <Path d={cloudArrow} fill={color} fillRule="evenodd" clipRule="evenodd" />
      <Path d={cloudShape} fill={color} />
    </Svg>
  );
}

export function HomeIcon({ size = 20, color = Colors.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="-2.083 -1.667 20 20" fill="none">
      <Path
        d="M5.52898 15.6445V13.0963C5.52898 12.4459 6.06014 11.9186 6.71536 11.9186H9.11051C9.42516 11.9186 9.72692 12.0427 9.94941 12.2635C10.1719 12.4844 10.2969 12.784 10.2969 13.0963V15.6445C10.2949 15.9149 10.4017 16.1749 10.5936 16.3668C10.7856 16.5587 11.0467 16.6667 11.3191 16.6667H12.9532C13.7164 16.6686 14.449 16.369 14.9893 15.834C15.5297 15.299 15.8333 14.5725 15.8333 13.8149V6.55572C15.8333 5.94372 15.5601 5.3632 15.0872 4.97056L9.52835 0.563224C8.56138 -0.209532 7.17593 -0.184582 6.23783 0.622482L0.805844 4.97056C0.310617 5.35163 0.0146269 5.93386 0 6.55572V13.8074C0 15.3865 1.28948 16.6667 2.88014 16.6667H4.47691C5.04269 16.6667 5.5025 16.2135 5.5066 15.6519L5.52898 15.6445Z"
        fill={color}
      />
    </Svg>
  );
}

export function FolderIcon({ size = 20, color = Colors.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="-1.25 -1.25 20 20" fill="none">
      <G stroke={color} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M16.5992 11.86C16.5992 14.8417 14.8417 16.5992 11.86 16.5992H5.375C2.38583 16.5992 0.625 14.8417 0.625 11.86V5.36C0.625 2.3825 1.72 0.625 4.7025 0.625H6.36917C6.9675 0.625833 7.53083 0.906667 7.88917 1.38583L8.65 2.3975C9.01 2.87583 9.57333 3.1575 10.1717 3.15833H12.53C15.5192 3.15833 16.6225 4.68 16.6225 7.7225L16.5992 11.86Z" />
        <Path d="M4.98425 10.8024H12.2634" />
      </G>
    </Svg>
  );
}

export function ProfileIcon({ size = 20, color = Colors.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="-3.4 -1.72 20 20" fill="none">
      <G stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <Path strokeWidth={1.25} d="M6.6004 11.0383C3.37738 11.0383 0.625 11.5256 0.625 13.4772C0.625 15.4288 3.35992 15.9336 6.6004 15.9336C9.82341 15.9336 12.575 15.4455 12.575 13.4947C12.575 11.5439 9.84087 11.0383 6.6004 11.0383Z" />
        <Path strokeWidth={1.19} d="M6.6004 8.25476C8.71548 8.25476 10.4298 6.53968 10.4298 4.4246C10.4298 2.30952 8.71548 0.595238 6.6004 0.595238C4.48532 0.595238 2.77024 2.30952 2.77024 4.4246C2.7631 6.53254 4.46627 8.24762 6.57341 8.25476H6.6004Z" />
      </G>
    </Svg>
  );
}

/** Green shield check used in the Welcome screen's selling points (Figma 68:2307). */
export function ShieldCheckIcon({ size = 14, color = Colors.success }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path
        d="M7 1.5L11.5 3.3V6.7C11.5 9.5 9.5 11.5 7 12.5C4.5 11.5 2.5 9.5 2.5 6.7V3.3L7 1.5Z"
        stroke={color}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <Path
        d="M5 7L6.4 8.4L9 5.8"
        stroke={color}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Envelope for the email sign-in button, drawn to match the Face ID icon's 22 box. */
export function MailIcon({ size = 22, color = Colors.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <Path
        d="M3.667 4.583h14.666c.507 0 .917.41.917.917v11c0 .506-.41.917-.917.917H3.667a.917.917 0 0 1-.917-.917v-11c0-.506.41-.917.917-.917Z"
        stroke={color}
        strokeWidth={1.71}
        strokeLinejoin="round"
      />
      <Path
        d="m2.75 6.417 7.25 5.07a1.75 1.75 0 0 0 2 0l7.25-5.07"
        stroke={color}
        strokeWidth={1.71}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
