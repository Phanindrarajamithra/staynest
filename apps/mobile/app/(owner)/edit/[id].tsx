import { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FACILITIES } from '@staynest/shared-types';
import { useTheme } from '../../context/AppContext';
import { api } from '../../lib/api';
import Button from '../../components/Button';
import FacilityChips from '../../components/FacilityChips';

export default function EditHostelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [facilities, setFacilities] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    city: '',
    area: '',
    collegeNearby: '',
    rent: '',
    contactNumber: '',
  });

  const { data } = useQuery({
    queryKey: ['hostel', id],
    queryFn: () => api.hostels.get(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (data?.data) {
      const h = data.data;
      setForm({
        name: h.name,
        description: h.description,
        city: h.city,
        area: h.area,
        collegeNearby: h.collegeNearby,
        rent: String(h.rent),
        contactNumber: h.contactNumber,
      });
      setFacilities(h.facilities);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: () =>
      api.hostels.update(id!, {
        ...form,
        rent: Number(form.rent),
        facilities: facilities as never[],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-hostels'] });
      Alert.alert('Success', 'Hostel updated');
      router.back();
    },
  });

  const inputStyle = [styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={[styles.title, { color: colors.text }]}>Edit Hostel</Text>
        {Object.entries(form).map(([key, value]) => (
          <TextInput
            key={key}
            style={inputStyle}
            placeholder={key}
            placeholderTextColor={colors.muted}
            value={value}
            onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))}
            multiline={key === 'description'}
          />
        ))}
        <FacilityChips
          facilities={FACILITIES}
          selected={facilities}
          onToggle={(f) =>
            setFacilities((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]))
          }
        />
        <View style={{ marginTop: 24 }}>
          <Button title="Save Changes" onPress={() => mutation.mutate()} loading={mutation.isPending} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 20 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 12 },
});
