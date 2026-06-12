import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/AppContext';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'outline' | 'danger';
}

export default function Button({ title, onPress, loading, variant = 'primary' }: Props) {
  const { colors } = useTheme();

  const bg =
    variant === 'primary' ? '#FF385C' : variant === 'danger' ? '#DC2626' : 'transparent';
  const textColor = variant === 'outline' ? colors.text : '#FFFFFF';
  const borderColor = variant === 'outline' ? colors.border : bg;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      style={[styles.btn, { backgroundColor: bg, borderColor }]}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  text: { fontSize: 16, fontWeight: '600' },
});
