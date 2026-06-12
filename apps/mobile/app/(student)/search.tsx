import { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';
import HostelCard from '../../components/HostelCard';
import SearchBar from '../../components/SearchBar';
import Button from '../../components/Button';

export default function SearchScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; city?: string }>();
  const [search, setSearch] = useState(params.q || params.city || '');
  const [showFilters, setShowFilters] = useState(false);
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [minRating, setMinRating] = useState('');

  const filters = useMemo(
    () => ({
      city: params.city || (search.includes(',') ? undefined : search || undefined),
      college: search.includes('University') || search.includes('College') ? search : undefined,
      area: search.includes(',') ? search.split(',')[0]?.trim() : undefined,
      minRent: minRent ? Number(minRent) : undefined,
      maxRent: maxRent ? Number(maxRent) : undefined,
      minRating: minRating ? Number(minRating) : undefined,
      limit: 50,
    }),
    [search, params.city, minRent, maxRent, minRating]
  );

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['hostels', filters],
    queryFn: () => api.hostels.list(filters),
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.top}>
        <SearchBar value={search} onChangeText={setSearch} />
        <TouchableOpacity onPress={() => setShowFilters(true)} style={styles.filterBtn}>
          <Ionicons name="options-outline" size={24} color="#FF385C" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <Text style={[styles.empty, { color: colors.muted }]}>Searching...</Text>
      ) : (
        <FlatList
          data={data?.data || []}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.muted }]}>No hostels found</Text>}
          renderItem={({ item }) => (
            <HostelCard
              hostel={item}
              onPress={() => router.push(`/(student)/hostel/${item._id}`)}
            />
          )}
        />
      )}

      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.bg }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Filters</Text>
            <Text style={[styles.label, { color: colors.muted }]}>Min rent (₹)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={minRent}
              onChangeText={setMinRent}
              keyboardType="numeric"
              placeholder="e.g. 5000"
              placeholderTextColor={colors.muted}
            />
            <Text style={[styles.label, { color: colors.muted }]}>Max rent (₹)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={maxRent}
              onChangeText={setMaxRent}
              keyboardType="numeric"
              placeholder="e.g. 15000"
              placeholderTextColor={colors.muted}
            />
            <Text style={[styles.label, { color: colors.muted }]}>Min rating</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={minRating}
              onChangeText={setMinRating}
              keyboardType="decimal-pad"
              placeholder="e.g. 4.0"
              placeholderTextColor={colors.muted}
            />
            <Button
              title="Apply Filters"
              onPress={() => {
                setShowFilters(false);
                refetch();
              }}
            />
            <TouchableOpacity onPress={() => setShowFilters(false)} style={{ marginTop: 12 }}>
              <Text style={{ textAlign: 'center', color: colors.muted }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  filterBtn: { padding: 8 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  label: { fontSize: 14, marginBottom: 6, marginTop: 8 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16 },
});
