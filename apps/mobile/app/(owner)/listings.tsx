import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';
import HostelCard from '../../components/HostelCard';

const STATUS_COLORS: Record<string, string> = {
  approved: '#22C55E',
  pending: '#F59E0B',
  rejected: '#EF4444',
};

export default function ListingsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-hostels'],
    queryFn: () => api.hostels.mine(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.hostels.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-hostels'] }),
  });

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete', `Remove "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(id) },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]}>My Listings</Text>
      {isLoading ? (
        <Text style={[styles.empty, { color: colors.muted }]}>Loading...</Text>
      ) : (
        <FlatList
          data={data?.data || []}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.muted }]}>No listings yet. Add your first hostel!</Text>
          }
          renderItem={({ item }) => (
            <View>
              <View style={styles.statusRow}>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
                  <Text style={{ color: STATUS_COLORS[item.status], fontWeight: '600', fontSize: 12, textTransform: 'capitalize' }}>
                    {item.status}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => router.push(`/(owner)/edit/${item._id}`)}>
                    <Ionicons name="create-outline" size={22} color={colors.text} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(item._id, item.name)}>
                    <Ionicons name="trash-outline" size={22} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
              <HostelCard hostel={item} onPress={() => router.push(`/(owner)/edit/${item._id}`)} />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', padding: 20, paddingBottom: 0 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, paddingHorizontal: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  actions: { flexDirection: 'row', gap: 16 },
});
