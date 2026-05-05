import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { getHistory, getGlobalStats, GameRecord, GlobalStats } from '../store/historyStore';
import { GridLevel } from '../engine/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Scoreboard'>;

const LEVEL_LABEL: Record<GridLevel, string> = { easy: '10x10', medium: '8x8', hard: '6x6' };

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h} sa ${m} dk`;
  if (m > 0) return `${m} dk ${s} sn`;
  return `${s} sn`;
}

export default function ScoreboardScreen({ navigation }: Props) {
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [history, setHistory] = useState<GameRecord[]>([]);

  useEffect(() => {
    async function load() {
      const [s, h] = await Promise.all([getGlobalStats(), getHistory()]);
      setStats(s);
      setHistory(h);
    }
    load();
  }, []);

  const renderItem = ({ item }: { item: GameRecord }) => (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <Text style={styles.cardTitle}>Oyun {item.id}</Text>
        <Text style={styles.cardDate}>{item.date}</Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.cardInfo}>🔲 {LEVEL_LABEL[item.level]}</Text>
        <Text style={styles.cardInfo}>🏆 {item.score}</Text>
        <Text style={styles.cardInfo}>📝 {item.wordCount} kelime</Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.cardInfo}>🔤 {item.longestWord || '-'}</Text>
        <Text style={styles.cardInfo}>⏱ {formatTime(item.durationSeconds)}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Skor Tablosu</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Genel istatistikler */}
      {stats && (
        <View style={styles.statsBox}>
          <View style={styles.statsRow}>
            <StatItem label="Toplam Oyun" value={String(stats.totalGames)} />
            <StatItem label="En Yüksek" value={String(stats.highScore)} />
            <StatItem label="Ortalama" value={String(stats.avgScore)} />
          </View>
          <View style={styles.statsRow}>
            <StatItem label="Toplam Kelime" value={String(stats.totalWords)} />
            <StatItem label="En Uzun" value={stats.longestWord || '-'} />
            <StatItem label="Toplam Süre" value={formatTime(stats.totalSeconds)} />
          </View>
        </View>
      )}

      {history.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Henüz oyun oynamadınız.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
  statsBox: {
    backgroundColor: '#16213e', marginHorizontal: 16, borderRadius: 14,
    padding: 16, marginBottom: 12,
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#e94560' },
  statLabel: { fontSize: 11, color: '#aaa', marginTop: 2, textAlign: 'center' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    backgroundColor: '#16213e', borderRadius: 12, padding: 14,
    marginBottom: 10, borderLeftWidth: 3, borderLeftColor: '#e94560',
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  cardTitle: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  cardDate: { color: '#aaa', fontSize: 13 },
  cardInfo: { color: '#ccc', fontSize: 13 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#aaa', fontSize: 16 },
});
