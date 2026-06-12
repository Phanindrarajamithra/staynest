import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../context/AppContext';

interface Props {
  facilities: string[];
  selected: string[];
  onToggle: (facility: string) => void;
}

export default function FacilityChips({ facilities, selected, onToggle }: Props) {
  const { colors } = useTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
      {facilities.map((f) => {
        const active = selected.includes(f);
        return (
          <TouchableOpacity
            key={f}
            onPress={() => onToggle(f)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? '#FF385C' : colors.card,
                borderColor: active ? '#FF385C' : colors.border,
              },
            ]}
          >
            <Text style={{ color: active ? '#FFF' : colors.text, fontSize: 13 }}>{f}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginVertical: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
});
