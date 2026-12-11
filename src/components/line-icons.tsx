/**
 * Small outline icons for the Upload, Records and Record screens, drawn on a
 * 24 box with round caps to match the Figma icon set. Pass `size` and `color`.
 */
import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { Colors } from '@/constants/theme';

type IconProps = { size?: number; color?: string; strokeWidth?: number };

function line(children: (color: string) => ReactNode, defaultColor: string = Colors.slate) {
  return function Icon({ size = 20, color = defaultColor, strokeWidth = 1.8 }: IconProps) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
          {children(color)}
        </G>
      </Svg>
    );
  };
}

export const CloseIcon = line(() => <Path d="M18 6 6 18M6 6l12 12" />);
export const CheckIcon = line(() => <Path d="M20 6 9 17l-5-5" />);
export const ChevronLeftIcon = line(() => <Path d="m15 18-6-6 6-6" />);
export const ChevronDownIcon = line(() => <Path d="m6 9 6 6 6-6" />);
export const ChevronRightLineIcon = line(() => <Path d="m9 18 6-6-6-6" />);
export const PlusIcon = line(() => <Path d="M12 5v14M5 12h14" />);
export const ArrowRightIcon = line(() => <Path d="M5 12h14M13 6l6 6-6 6" />);

export const CameraIcon = line(() => (
  <>
    <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
    <Circle cx={12} cy={13} r={3.5} />
  </>
));

export const GalleryIcon = line(() => (
  <>
    <Rect x={3} y={3} width={18} height={18} rx={3} />
    <Circle cx={9} cy={9} r={2} />
    <Path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
  </>
));

export const CloudIcon = line(() => (
  <>
    <Path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1 0 8H7Z" />
    <Path d="M12 16v-5M9.5 13.5 12 11l2.5 2.5" />
  </>
));

export const ScanLineIcon = line(() => (
  <>
    <Path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
    <Path d="M3 12h18" />
  </>
));

export const FileIcon = line(() => (
  <>
    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
    <Path d="M14 2v6h6" />
  </>
));

export const FileUploadIcon = line(() => (
  <>
    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
    <Path d="M14 2v6h6M12 18v-6M9 15l3-3 3 3" />
  </>
));

export const FileTextIcon = line(() => (
  <>
    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
    <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
  </>
));

export const FolderLineIcon = line(() => (
  <Path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h16Z" />
));

export const InfoIcon = line(() => (
  <>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 16v-4M12 8h.01" />
  </>
));

export const AlertIcon = line(() => (
  <>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 8v4M12 16h.01" />
  </>
));

export const CalendarIcon = line(() => (
  <>
    <Rect x={3} y={4} width={18} height={18} rx={2} />
    <Path d="M16 2v4M8 2v4M3 10h18" />
  </>
));

export const ShareIcon = line(() => (
  <>
    <Path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
    <Path d="m16 6-4-4-4 4M12 2v13" />
  </>
));

export const MoreIcon = line((c) => (
  <>
    <Circle cx={5} cy={12} r={1} fill={c} />
    <Circle cx={12} cy={12} r={1} fill={c} />
    <Circle cx={19} cy={12} r={1} fill={c} />
  </>
));

export const TrashIcon = line(() => (
  <>
    <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <Path d="M10 11v6M14 11v6" />
  </>
));

export const DownloadIcon = line(() => (
  <>
    <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <Path d="m7 10 5 5 5-5M12 15V3" />
  </>
));

export const LockIcon = line(() => (
  <>
    <Rect x={4} y={11} width={16} height={10} rx={2} />
    <Path d="M8 11V7a4 4 0 1 1 8 0v4" />
  </>
));

export const SlidersIcon = line(() => (
  <>
    <Path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <Circle cx={15} cy={7} r={2} />
    <Circle cx={9} cy={17} r={2} />
  </>
));

export const ExpandIcon = line(() => <Path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />);

export const RotateIcon = line(() => (
  <>
    <Path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <Path d="M3 3v5h5" />
  </>
));

export const FlashIcon = line(() => <Path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />);

export const SparkleIcon = line((c) => (
  <Path
    d="M12 3l1.6 4.8a2 2 0 0 0 1.3 1.3L19.5 10.6l-4.6 1.5a2 2 0 0 0-1.3 1.3L12 18l-1.6-4.6a2 2 0 0 0-1.3-1.3L4.5 10.6l4.6-1.5a2 2 0 0 0 1.3-1.3L12 3Z"
    fill={c}
  />
));

export const ListCheckIcon = line(() => <Path d="M4 6h11M4 12h8M4 18h7M15 17l2 2 4-4" />);

export const SelectIcon = line(() => (
  <>
    <Rect x={4} y={4} width={16} height={16} rx={4} />
    <Path d="m8.5 12 2.5 2.5 4.5-5" />
  </>
));

export const BuildingIcon = line(() => (
  <>
    <Path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <Path d="M6 12H4a2 2 0 0 0-2 2v8h4M18 9h2a2 2 0 0 1 2 2v11h-4M10 6h4M12 4v4M10 22v-4h4v4" />
  </>
));

export const FlaskIcon = line(() => (
  <>
    <Path d="M9 2v7.3L4.2 18a2 2 0 0 0 1.8 3h12a2 2 0 0 0 1.8-3L15 9.3V2" />
    <Path d="M8 2h8M7 15h10" />
  </>
));

export const WifiOffIcon = line(() => (
  <>
    <Path d="M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.8M19 12.9a10 10 0 0 0-2.2-1.6M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M12 20h.01" />
  </>
));

/** Solid status dots used beside file names. */
export function StatusDot({ tone, size = 16 }: { tone: 'ok' | 'warn' | 'error'; size?: number }) {
  const fill = tone === 'ok' ? Colors.success : tone === 'warn' ? '#F59E0B' : Colors.danger;
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Circle cx={8} cy={8} r={8} fill={fill} />
      {tone === 'ok' ? (
        <Path d="m4.8 8.2 2.1 2.1 4.3-4.4" stroke="#fff" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <Path d="M8 4.5v4.2M8 11.3h.01" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
      )}
    </Svg>
  );
}
