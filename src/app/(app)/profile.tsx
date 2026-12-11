import { PlaceholderScreen } from '@/screens/placeholder-screen';
import { signOut, useAuth } from '@/lib/auth';

export default function ProfileRoute() {
  const { session } = useAuth();
  return (
    <PlaceholderScreen
      title="Profile"
      subtitle={session?.user.email ? `Signed in as ${session.user.email}` : undefined}
      action={{ label: 'Sign out', onPress: () => void signOut() }}
    />
  );
}
