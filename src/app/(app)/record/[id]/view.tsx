import { useLocalSearchParams } from 'expo-router';

import { ViewerScreen } from '@/screens/record/viewer-screen';

export default function ViewerRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ViewerScreen id={id} />;
}
