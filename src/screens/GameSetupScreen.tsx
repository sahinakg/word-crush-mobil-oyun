import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { GridLevel, MOVE_COUNT, GRID_SIZE } from '../engine/types';

type Props = NativeStackScreenProps<RootStackParamList, 'GameSetup'>;

const LEVELS: { level: GridLevel; label: string; color: string }[] = [
  { level: 'easy',   label: 'KOLAY',  color: '#27ae60' },
  { level: 'medium', label: 'ORTA',   color: '#f39c12' },
  { level: 'hard',   label: 'ZOR',    color: '#e74c3c' },
];

export default function GameSetupScreen({ navigation }: Props) {
  const [selected, setSelected] = useState<GridLevel | null>(null);

  const handleStart = () => {
    if (!selected) return;
    navigation.replace('Game', { level: selected });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Oyun Ayarları</Text>
      <Text style={styles.subtitle}>Grid boyutunu seçin</Text>

      {LEVELS.map(({ level, label, color }) => (
        <TouchableOpacity
          key={level}
          style={[styles.card, { borderColor: color }, selected === level && { backgroundColor: color }]}
          onPress={() => setSelected(level)}
          activeOpacity={0.8}
        >
          <Text style={[styles.cardLabel, selected === level && { color: '#fff' }]}>{label}</Text>
          <Text style={[styles.cardDetail, selected === level && { color: '#fff' }]}>
            {GRID_SIZE[level]}x{GRID_SIZE[level]} Grid  •  {MOVE_COUNT[level]} Hamle
          </Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={[styles.startBtn, !selected && styles.disabled]}
        onPress={handleStart}
        disabled={!selected}
        activeOpacity={0.8}
      >
        <Text style={styles.startText}>OYUNU BAŞLAT</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backText}>← Geri</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#e94560', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#aaa', marginBottom: 40 },
  card: {
    width: '85%', borderRadius: 14, borderWidth: 2,
    padding: 20, marginBottom: 16, alignItems: 'center', backgroundColor: '#16213e',
  },
  cardLabel: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  cardDetail: { fontSize: 13, color: '#aaa', marginTop: 4 },
  startBtn: {
    marginTop: 32, backgroundColor: '#e94560', borderRadius: 14,
    paddingVertical: 18, paddingHorizontal: 48,
  },
  disabled: { backgroundColor: '#555' },
  startText: { color: '#fff', fontWeight: 'bold', fontSize: 18, letterSpacing: 2 },
  backBtn: { marginTop: 24 },
  backText: { color: '#888', fontSize: 15 },
});
