import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  SafeAreaView, Alert, LayoutAnimation, Platform, UIManager, Animated,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { JOKERS, JokerDef, JokerKey } from '../constants/jokers';
import { getGold, spendGold, addJoker, getJokers, JokerInventory } from '../store/userStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Market'>;

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type BuyScales = Record<JokerKey, Animated.Value>;

export default function MarketScreen({ navigation }: Props) {
  const [gold, setGold] = useState(0);
  const [inventory, setInventory] = useState<JokerInventory>({
    balik: 0, tekerlek: 0, lolipop: 0, degistirme: 0, karistirma: 0, parti: 0,
  });
  const [expandedKey, setExpandedKey] = useState<JokerKey | null>(null);

  const buyScales = useRef<BuyScales>({
    balik: new Animated.Value(1),
    tekerlek: new Animated.Value(1),
    lolipop: new Animated.Value(1),
    degistirme: new Animated.Value(1),
    karistirma: new Animated.Value(1),
    parti: new Animated.Value(1),
  }).current;

  const loadData = async () => {
    const [g, inv] = await Promise.all([getGold(), getJokers()]);
    setGold(g);
    setInventory(inv);
  };

  useEffect(() => { loadData(); }, []);

  const playPulse = (key: JokerKey) => {
    const v = buyScales[key];
    Animated.sequence([
      Animated.timing(v, { toValue: 1.15, duration: 120, useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
  };

  const toggleExpand = (key: JokerKey) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedKey(prev => (prev === key ? null : key));
  };

  const handleBuy = async (joker: JokerDef) => {
    if (gold < joker.price) {
      Alert.alert('Yetersiz Altın', `Bu joker için ${joker.price} 🪙 gerekiyor.`);
      return;
    }
    Alert.alert(
      `${joker.emoji} ${joker.name}`,
      `${joker.price} 🪙 karşılığında satın almak istiyor musunuz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Satın Al', onPress: async () => {
            const ok = await spendGold(joker.price);
            if (ok) {
              await addJoker(joker.key);
              await loadData();
              playPulse(joker.key);
              Alert.alert('Başarılı', `${joker.emoji} ${joker.name} envanterinize eklendi!`);
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: JokerDef }) => {
    const isExpanded = expandedKey === item.key;
    const scale = buyScales[item.key];
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => toggleExpand(item.key)}
      >
        <View style={styles.cardRow}>
          <Text style={styles.jokerEmoji}>{item.emoji}</Text>
          <View style={styles.cardInfo}>
            <Text style={styles.jokerName}>{item.name}</Text>
            <Text style={styles.jokerDesc}>{item.description}</Text>
            <Text style={styles.jokerOwned}>Envanter: {inventory[item.key] ?? 0} adet</Text>
          </View>
          <Animated.View style={{ transform: [{ scale }] }}>
            <TouchableOpacity
              style={[styles.buyBtn, gold < item.price && styles.buyDisabled]}
              onPress={() => handleBuy(item)}
              activeOpacity={0.8}
            >
              <Text style={styles.buyPrice}>{item.price}</Text>
              <Text style={styles.buyGold}>🪙</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {isExpanded && (
          <View style={styles.detailBox}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Kullanım Amacı</Text>
              <Text style={styles.detailText}>{item.usage}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Nasıl Kullanılır</Text>
              <Text style={styles.detailText}>{item.howTo}</Text>
            </View>
          </View>
        )}

        <Text style={styles.expandHint}>
          {isExpanded ? '▲ Kapat' : '▼ Detayları Gör'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Market</Text>
        <View style={styles.goldBadge}>
          <Text style={styles.goldText}>🪙 {gold}</Text>
        </View>
      </View>

      <Text style={styles.subtitle}>Joker satın alarak oyununu güçlendir!</Text>

      <FlatList
        data={JOKERS}
        keyExtractor={item => item.key}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12,
  },
  backBtn: { padding: 8 },
  backText: { color: '#e94560', fontSize: 22, fontWeight: 'bold' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  goldBadge: { backgroundColor: '#16213e', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  goldText: { color: '#f1c40f', fontWeight: 'bold', fontSize: 15 },
  subtitle: { color: '#aaa', fontSize: 13, textAlign: 'center', marginBottom: 12 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    backgroundColor: '#16213e', borderRadius: 14, padding: 16, marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row', alignItems: 'center',
  },
  jokerEmoji: { fontSize: 36, marginRight: 12 },
  cardInfo: { flex: 1 },
  jokerName: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  jokerDesc: { color: '#aaa', fontSize: 12, marginTop: 2 },
  jokerOwned: { color: '#e94560', fontSize: 12, marginTop: 4 },
  buyBtn: {
    backgroundColor: '#e94560', borderRadius: 10,
    paddingVertical: 8, paddingHorizontal: 10, alignItems: 'center', minWidth: 60,
  },
  buyDisabled: { backgroundColor: '#555' },
  buyPrice: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  buyGold: { fontSize: 12 },
  detailBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
  },
  detailRow: {
    marginBottom: 8,
  },
  detailLabel: {
    color: '#f1c40f',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  detailText: {
    color: '#ddd',
    fontSize: 13,
    lineHeight: 18,
  },
  expandHint: {
    color: '#7a8aa8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
});
