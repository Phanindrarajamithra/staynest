import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { colors } = useTheme();

  const { data } = useQuery({
    queryKey: ['my-hostels'],
    queryFn: () => api.hostels.mine(),
  });

  const hostels = data?.data || [];
  const approved = hostels.filter((h) => h.status === 'approved').length;
  const pending = hostels.filter((h) => h.status === 'pending').length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={[styles.greeting, { color: colors.text }]}>Hi, {user?.name} 👋</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>Manage your hostel listings</Text>

        <View style={styles.stats}>
          <StatCard icon="home" label="Total Listings" value={hostels.length} colors={colors} />
          <StatCard icon="checkmark-circle" label="Approved" value={approved} colors={colors} />
          <StatCard icon="time" label="Pending" value={pending} colors={colors} />
        </View>

        <Text style={[styles.section, { color: colors.text }]}>Quick tips</Text>
        <View style={[styles.tip, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.tipText, { color: colors.muted }]}>
            New listings require admin approval before students can see them. Keep photos clear and details accurate.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  icon,
  label,
  value,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number;
  colors: { card: string; text: string; muted: string; border: string };
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name={icon} size={28} color="#FF385C" />
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  greeting: { fontSize: 28, fontWeight: '800' },
  sub: { fontSize: 15, marginTop: 4, marginBottom: 24 },
  stats: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, padding: 16, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '800', marginTop: 8 },
  statLabel: { fontSize: 12, marginTop: 4, textAlign: 'center' },
  section: { fontSize: 18, fontWeight: '700', marginTop: 28, marginBottom: 12 },
  tip: { padding: 16, borderRadius: 12, borderWidth: 1 },
  tipText: { fontSize: 14, lineHeight: 20 },
});
