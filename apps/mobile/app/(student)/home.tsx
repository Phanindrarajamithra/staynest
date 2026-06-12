import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';
import SearchBar from '../../components/SearchBar';
import HostelCard from '../../components/HostelCard';

const POPULAR_CITIES = ['Bangalore', 'Pune', 'Delhi', 'Mumbai', 'Hyderabad'];

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');

  const { data } = useQuery({
    queryKey: ['hostels', 'featured'],
    queryFn: () => api.hostels.list({ limit: 6 }),
  });

  const handleSearch = () => {
    router.push({ pathname: '/(student)/search', params: { q: query } });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.text }]}>Find your stay 🏠</Text>
          <Text style={[styles.sub, { color: colors.muted }]}>Hostels & PGs near your college</Text>
        </View>

        <TouchableOpacity onPress={handleSearch} activeOpacity={1}>
          <SearchBar value={query} onChangeText={setQuery} />
        </TouchableOpacity>

        <Text style={[styles.section, { color: colors.text }]}>Popular cities</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cities}>
          {POPULAR_CITIES.map((city) => (
            <TouchableOpacity
              key={city}
              onPress={() => router.push({ pathname: '/(student)/search', params: { city } })}
              style={[styles.cityChip, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={{ color: colors.text, fontWeight: '500' }}>{city}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={[styles.section, { color: colors.text }]}>Featured hostels</Text>
        {data?.data?.map((hostel) => (
          <HostelCard
            key={hostel._id}
            hostel={hostel}
            onPress={() => router.push(`/(student)/hostel/${hostel._id}`)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingBottom: 8 },
  greeting: { fontSize: 28, fontWeight: '800' },
  sub: { fontSize: 15, marginTop: 4 },
  section: { fontSize: 18, fontWeight: '700', paddingHorizontal: 20, marginTop: 20, marginBottom: 12 },
  cities: { paddingHorizontal: 20 },
  cityChip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1, marginRight: 10 },
});
