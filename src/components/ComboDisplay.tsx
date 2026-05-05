import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';

interface Props {
  word: string;
  points: number;
  comboCount: number;
  visible: boolean;
}

export default function ComboDisplay({ word, points, comboCount, visible }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    opacity.setValue(1);
    translateY.setValue(0);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 1800, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -60, duration: 1800, useNativeDriver: true }),
    ]).start();
  }, [visible, word, points]);

  if (!visible) return null;

  return (
    <Animated.View pointerEvents="none" style={[styles.container, { opacity, transform: [{ translateY }] }]}>
      <Text style={styles.word}>{word}</Text>
      <Text style={styles.points}>+{points}</Text>
      {comboCount > 1 && <Text style={styles.combo}>{comboCount}x COMBO!</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute', alignSelf: 'center', alignItems: 'center',
    top: '35%', zIndex: 99, pointerEvents: 'none',
  },
  word: { fontSize: 28, fontWeight: 'bold', color: '#fff', textShadowColor: '#000', textShadowRadius: 4 },
  points: { fontSize: 22, fontWeight: 'bold', color: '#f1c40f' },
  combo: { fontSize: 18, fontWeight: 'bold', color: '#e94560' },
});
