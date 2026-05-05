import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { JOKERS, JokerKey } from '../constants/jokers';
import { JokerInventory } from '../store/userStore';

interface Props {
  inventory: JokerInventory;
  activeJoker: JokerKey | null;
  onSelect: (key: JokerKey) => void;
}

export default function JokerBar({ inventory, activeJoker, onSelect }: Props) {
  return (
    <View style={styles.bar}>
      {JOKERS.map(({ key, emoji, name }) => {
        const count = inventory[key] ?? 0;
        const isActive = activeJoker === key;
        const disabled = count <= 0;
        return (
          <TouchableOpacity
            key={key}
            style={[styles.btn, isActive && styles.active, disabled && styles.disabled]}
            onPress={() => !disabled && onSelect(key)}
            activeOpacity={0.7}
            disabled={disabled}
          >
            <Text style={styles.emoji}>{emoji}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{count}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-evenly', paddingVertical: 10, backgroundColor: '#16213e' },
  btn: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: '#0f3460',
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent',
  },
  active: { borderColor: '#e94560' },
  disabled: { opacity: 0.35 },
  emoji: { fontSize: 22 },
  badge: {
    position: 'absolute', top: -4, right: -4,
    backgroundColor: '#e94560', borderRadius: 8, minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
});
