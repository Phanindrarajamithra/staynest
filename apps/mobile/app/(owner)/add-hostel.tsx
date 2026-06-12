import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FACILITIES } from '@staynest/shared-types';
import { useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';
import Button from '../../components/Button';
import FacilityChips from '../../components/FacilityChips';

export default function AddHostelScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [facilities, setFacilities] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    city: '',
    area: '',
    collegeNearby: '',
    rent: '',
    contactNumber: '',
    lat: '12.9716',
    lng: '77.5946',
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const toggleFacility = (f: string) => {
    setFacilities((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      setLoading(true);
      try {
        const blob = await fetch(result.assets[0].uri).then((r) => r.blob());
        const res = await api.upload.image(blob, 'hostel.jpg');
        setPhotos((p) => [...p, res.data.url]);
      } catch {
        Alert.alert('Error', 'Failed to upload photo');
      } finally {
        setLoading(false);
      }
    }
  };

  const mutation = useMutation({
    mutationFn: () =>
      api.hostels.create({
        name: form.name,
        description: form.description,
        city: form.city,
        area: form.area,
        collegeNearby: form.collegeNearby,
        rent: Number(form.rent),
        photos,
        facilities: facilities as never[],
        location: { lat: Number(form.lat), lng: Number(form.lng) },
        contactNumber: form.contactNumber,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-hostels'] });
      Alert.alert('Success', 'Hostel submitted for approval');
      router.push('/(owner)/listings');
    },
    onError: (err: unknown) => {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create';
      Alert.alert('Error', message);
    },
  });

  const handleSubmit = () => {
    if (!form.name || !form.description || !form.city || !form.rent || !form.contactNumber) {
      Alert.alert('Error', 'Please fill required fields');
      return;
    }
    mutation.mutate();
  };

  const inputStyle = [styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={[styles.title, { color: colors.text }]}>Add Hostel</Text>

        {['name', 'description', 'city', 'area', 'collegeNearby', 'rent', 'contactNumber'].map((field) => (
          <TextInput
            key={field}
            style={inputStyle}
            placeholder={field.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
            placeholderTextColor={colors.muted}
            value={form[field as keyof typeof form]}
            onChangeText={(v) => update(field, v)}
            multiline={field === 'description'}
          />
        ))}

        <Text style={[styles.label, { color: colors.muted }]}>Location (lat/lng)</Text>
        <View style={styles.row}>
          <TextInput style={[inputStyle, { flex: 1 }]} placeholder="Lat" value={form.lat} onChangeText={(v) => update('lat', v)} keyboardType="decimal-pad" placeholderTextColor={colors.muted} />
          <TextInput style={[inputStyle, { flex: 1 }]} placeholder="Lng" value={form.lng} onChangeText={(v) => update('lng', v)} keyboardType="decimal-pad" placeholderTextColor={colors.muted} />
        </View>

        <Text style={[styles.label, { color: colors.muted }]}>Facilities</Text>
        <FacilityChips facilities={FACILITIES} selected={facilities} onToggle={toggleFacility} />

        <Text style={[styles.label, { color: colors.muted }]}>Photos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {photos.map((uri, i) => (
            <Image key={i} source={{ uri }} style={styles.thumb} />
          ))}
          <TouchableOpacity onPress={pickImage} style={[styles.addPhoto, { borderColor: colors.border }]}>
            <Text style={{ color: colors.muted }}>+ Add</Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={{ marginTop: 24 }}>
          <Button title="Submit Listing" onPress={handleSubmit} loading={mutation.isPending || loading} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 20 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 12 },
  label: { fontSize: 14, marginBottom: 8, marginTop: 8 },
  row: { flexDirection: 'row', gap: 12 },
  thumb: { width: 80, height: 80, borderRadius: 8, marginRight: 8 },
  addPhoto: { width: 80, height: 80, borderRadius: 8, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
});
