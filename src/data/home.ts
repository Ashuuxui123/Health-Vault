/**
 * Placeholder data for the Home screen. Replaced by Supabase queries later.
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

/** Rising trend: 20 bars from ~12% to ~94% of the chart height. */
const statTrend = [
  0.125, 0.144, 0.163, 0.181, 0.2, 0.219, 0.238, 0.256, 0.275, 0.294, 0.313, 0.331, 0.375, 0.456,
  0.538, 0.619, 0.7, 0.781, 0.863, 0.944,
];

/** Provider activity: 12 bars from ~10% to 90%. */
const providerTrend = [0.1, 0.13, 0.16, 0.19, 0.22, 0.25, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9];

export type RecordTypeTile = 'blood' | 'scan';

export const homeData = {
  user: { firstName: 'Ayesha' },
  dateLabel: 'Tuesday, Nov 10',
  unreadNotifications: 3,
  stats: [
    { key: 'records', label: 'Records', value: '248', caption: '12 added this month', trend: statTrend },
    { key: 'hospitals', label: 'Hospitals', value: '08', caption: '3 active treatments', trend: statTrend },
  ],
  recentRecords: [
    {
      id: 'r1',
      title: 'Blood Reports',
      source: 'Apollo Diagnostics',
      date: 'Nov 08, 2025',
      tile: 'blood' as RecordTypeTile,
      image: img.blood,
    },
    {
      id: 'r2',
      title: 'MRI Scans',
      source: 'City Care Hospital',
      date: 'Nov 05, 2025',
      tile: 'scan' as RecordTypeTile,
      image: img.mri,
    },
  ],
  providers: {
    connectedFolders: 8,
    items: [
      { id: 'p1', name: 'Apollo\nHospital', count: '24 records', image: img.hospital, trend: providerTrend },
      { id: 'p2', name: 'City Care\nHospital', count: '12 records', image: img.hospital, trend: providerTrend },
      { id: 'p3', name: 'Sunrise\nDiagnostics', count: '8 reports', image: img.diagnostics, trend: providerTrend },
    ],
  },
  treatmentFolders: [
    { id: 'f1', name: 'Cardiology', count: '6 docs', image: img.cardiology },
    { id: 'f2', name: 'General Checkup', count: '4 records', image: img.checkup },
    { id: 'f3', name: 'Orthopedic Care', count: '5 docs', image: img.orthopedic },
    { id: 'f4', name: 'Blood Reports', count: '8 records', image: img.blood, tile: 'blood' as RecordTypeTile },
  ],
};
