/**
 * Home screen artwork. The numbers and lists come from src/lib/records/home-data.ts.
 */
import type { ImageProps } from 'expo-image';

type ImageSourcePropType = ImageProps['source'];

const img = {
  mascot: require('@/assets/images/home/mascot.png'),
  blood: require('@/assets/images/home/blood.png'),
  mri: require('@/assets/images/home/mri.png'),
  hospital: require('@/assets/images/home/hospital.png'),
  diagnostics: require('@/assets/images/home/diagnostics.png'),
  cardiology: require('@/assets/images/home/cardiology.png'),
  checkup: require('@/assets/images/home/checkup.png'),
  orthopedic: require('@/assets/images/home/orthopedic.png'),
  healthAi: require('@/assets/images/home/health-ai.png'),
} satisfies Record<string, ImageSourcePropType>;

export const HomeImages = img;

export type RecordTypeTile = 'blood' | 'scan';
