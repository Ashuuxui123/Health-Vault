import { useLocalSearchParams } from 'expo-router';

import { EditRecordScreen } from '@/screens/record/edit-screen';

export default function EditRecordRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditRecordScreen id={id} />;
}
