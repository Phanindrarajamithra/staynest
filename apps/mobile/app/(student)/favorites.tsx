import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';
import HostelCard from '../../components/HostelCard';

export default function FavoritesScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => api.favorites.list(),
  });

  const removeMutation = useMutation({
    mutationFn: (hostelId: string) => api.favorites.remove(hostelId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]}>Saved Hostels</Text>
      {isLoading ? (
        <Text style={[styles.empty, { color: colors.muted }]}>Loading...</Text>
      ) : (
        <FlatList
          data={data?.data || []}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.muted }]}>
              No saved hostels yet. Tap the heart on a listing to save it.
            </Text>
          }
          renderItem={({ item }) => (
            <HostelCard
              hostel={item}
              isFavorite
              onPress={() => router.push(`/(student)/hostel/${item._id}`)}
              onFavorite={() => removeMutation.mutate(item._id)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', padding: 20, paddingBottom: 0 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16, paddingHorizontal: 32 },
});
