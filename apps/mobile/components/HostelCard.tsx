import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Hostel } from '@staynest/shared-types';
import { useTheme } from '../context/AppContext';

interface Props {
  hostel: Hostel;
  onPress: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
}

export default function HostelCard({ hostel, onPress, onFavorite, isFavorite }: Props) {
  const { colors } = useTheme();
  const photo = hostel.photos?.[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c2d0e2?w=400';

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      activeOpacity={0.85}
    >
      <Image source={{ uri: photo }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {hostel.name}
          </Text>
          {onFavorite && (
            <TouchableOpacity onPress={onFavorite} hitSlop={8}>
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={isFavorite ? '#FF385C' : colors.muted}
              />
            </TouchableOpacity>
          )}
        </View>
        <Text style={[styles.location, { color: colors.muted }]}>
          {hostel.area}, {hostel.city}
        </Text>
        <View style={styles.row}>
          <Text style={styles.rent}>₹{hostel.rent.toLocaleString()}/mo</Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color="#FF385C" />
            <Text style={[styles.ratingText, { color: colors.text }]}>{hostel.rating.toFixed(1)}</Text>
          </View>
        </View>
        {hostel.distance !== undefined && (
          <Text style={[styles.distance, { color: colors.muted }]}>
            {hostel.distance.toFixed(1)} km from college
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, overflow: 'hidden', marginBottom: 16, borderWidth: 1 },
  image: { width: '100%', height: 180 },
  content: { padding: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 17, fontWeight: '600', flex: 1, marginRight: 8 },
  location: { fontSize: 14, marginTop: 4 },
  rent: { fontSize: 16, fontWeight: '700', color: '#FF385C', marginTop: 8 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  ratingText: { fontSize: 14, fontWeight: '600' },
  distance: { fontSize: 13, marginTop: 4 },
});
