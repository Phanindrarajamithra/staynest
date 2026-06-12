import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useTheme } from '../../context/AppContext';
import Button from '../../components/Button';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { colors } = useTheme();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.avatar, { backgroundColor: colors.card }]}>
        <Ionicons name="person" size={48} color="#FF385C" />
      </View>
      <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
      <Text style={[styles.email, { color: colors.muted }]}>{user?.email}</Text>
      <View style={[styles.badge, { backgroundColor: colors.card }]}>
        <Text style={{ color: '#FF385C', fontWeight: '600', textTransform: 'capitalize' }}>
          {user?.role}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="Sign Out" onPress={handleLogout} variant="outline" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24 },
  avatar: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  name: { fontSize: 24, fontWeight: '700', marginTop: 16 },
  email: { fontSize: 15, marginTop: 4 },
  badge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16, marginTop: 12 },
  actions: { width: '100%', marginTop: 40 },
});
