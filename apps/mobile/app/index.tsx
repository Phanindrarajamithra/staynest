import { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AppContext';

export default function SplashScreen() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const timer = setTimeout(() => {
      if (!user) {
        router.replace('/(auth)/login');
      } else if (user.role === 'owner') {
        router.replace('/(owner)/dashboard');
      } else {
        router.replace('/(student)/home');
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [user, isLoading, router]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>StayNest</Text>
      <Text style={styles.tagline}>Find your perfect student stay</Text>
      <ActivityIndicator size="large" color="#FFF" style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FF385C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { fontSize: 42, fontWeight: '800', color: '#FFF' },
  tagline: { fontSize: 16, color: 'rgba(255,255,255,0.9)', marginTop: 8 },
});
