import { View, Text, ScrollView, Image, StyleSheet, Linking, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';
import FacilityChips from '../../components/FacilityChips';
import Button from '../../components/Button';

export default function HostelDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['hostel', id],
    queryFn: () => api.hostels.get(id!),
    enabled: !!id,
  });

  const hostel = data?.data;

  const favoriteMutation = useMutation({
    mutationFn: () => api.favorites.add(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      Alert.alert('Saved', 'Added to favorites');
    },
    onError: () => Alert.alert('Error', 'Could not add to favorites'),
  });

  const callOwner = () => {
    if (hostel?.contactNumber) Linking.openURL(`tel:${hostel.contactNumber}`);
  };

  const whatsappOwner = () => {
    if (hostel?.contactNumber) {
      const num = hostel.contactNumber.replace(/\D/g, '');
      Linking.openURL(`whatsapp://send?phone=${num}&text=Hi, I'm interested in ${hostel.name}`);
    }
  };

  if (isLoading || !hostel) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 40 }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const photo = hostel.photos?.[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c2d0e2?w=800';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: photo }} style={styles.hero} />
        <View style={styles.content}>
          <Text style={[styles.name, { color: colors.text }]}>{hostel.name}</Text>
          <Text style={[styles.location, { color: colors.muted }]}>
            {hostel.area}, {hostel.city} · Near {hostel.collegeNearby}
          </Text>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Ionicons name="star" size={18} color="#FF385C" />
              <Text style={[styles.statText, { color: colors.text }]}>{hostel.rating.toFixed(1)}</Text>
            </View>
            <Text style={[styles.rent, { color: colors.text }]}>₹{hostel.rent.toLocaleString()}/mo</Text>
          </View>

          {hostel.distance !== undefined && (
            <Text style={[styles.distance, { color: colors.muted }]}>
              {hostel.distance.toFixed(1)} km from college
            </Text>
          )}

          <Text style={[styles.section, { color: colors.text }]}>About</Text>
          <Text style={[styles.desc, { color: colors.muted }]}>{hostel.description}</Text>

          <Text style={[styles.section, { color: colors.text }]}>Facilities</Text>
          <FacilityChips
            facilities={hostel.facilities}
            selected={hostel.facilities}
            onToggle={() => {}}
          />

          <Text style={[styles.section, { color: colors.text }]}>Location</Text>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: hostel.location.lat,
              longitude: hostel.location.lng,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            <Marker coordinate={{ latitude: hostel.location.lat, longitude: hostel.location.lng }} />
          </MapView>

          <View style={styles.actions}>
            <Button title="Call Owner" onPress={callOwner} />
            <View style={{ height: 12 }} />
            <Button title="WhatsApp" onPress={whatsappOwner} variant="outline" />
            <View style={{ height: 12 }} />
            <Button title="Save to Favorites" onPress={() => favoriteMutation.mutate()} variant="outline" />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  back: { position: 'absolute', top: 56, left: 16, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 20, padding: 8 },
  hero: { width: '100%', height: 280 },
  content: { padding: 20 },
  name: { fontSize: 26, fontWeight: '800' },
  location: { fontSize: 15, marginTop: 6 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { fontSize: 16, fontWeight: '600' },
  rent: { fontSize: 22, fontWeight: '800', color: '#FF385C' },
  distance: { fontSize: 14, marginTop: 8 },
  section: { fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  desc: { fontSize: 15, lineHeight: 22 },
  map: { width: '100%', height: 200, borderRadius: 16, marginTop: 8 },
  actions: { marginTop: 24, marginBottom: 32 },
});
