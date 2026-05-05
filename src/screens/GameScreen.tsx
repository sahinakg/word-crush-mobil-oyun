import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, Alert, TouchableOpacity,
  SafeAreaView, Animated, Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

import { Grid, Position, GridLevel, SpecialPowerType } from '../engine/types';
import { generateGrid, reshuffleIfNeeded } from '../engine/gridGenerator';
import { validateWord } from '../engine/wordValidator';
import { calcTotalScore } from '../engine/scoreCalculator';
import { getSpecialPowerForLength, applyGravityAndRefill, triggerSpecialPower } from '../engine/specialPowers';
import { countAvailableWords } from '../engine/wordScanner';
import { loadDictionary } from '../data/dictionary';

import {
  initGame, updateGrid, applyWordResult, applyFailedAttempt,
  setActiveJoker, isGameOver, getElapsedSeconds, clearGame,
  getGameState,
} from '../store/gameStore';
import { getJokers, useJoker, JokerInventory } from '../store/userStore';
import { saveGame } from '../store/historyStore';
import { JokerKey } from '../constants/jokers';

import GridView from '../components/GridView';
import JokerBar from '../components/JokerBar';
import ComboDisplay from '../components/ComboDisplay';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

const JOKER_FLASH_COLORS: Record<JokerKey, string> = {
  balik: '#3498db',       // mavi
  tekerlek: '#e67e22',    // turuncu
  lolipop: '#ff5ca8',     // pembe
  degistirme: '#f1c40f',  // sarı
  karistirma: '#8e44ad',  // mor (gökkuşağı yerine)
  parti: '#27ae60',       // yeşil
};

export default function GameScreen({ route, navigation }: Props) {
  const params = (route?.params ?? {}) as Partial<{ level: GridLevel }>;
  const level: GridLevel = params.level ?? 'easy';

  const [grid, setGrid] = useState<Grid | null>(null);
  const [selectedPath, setSelectedPath] = useState<Position[]>([]);
  const [movesLeft, setMovesLeft] = useState(0);
  const [score, setScore] = useState(0);
  const [availableWords, setAvailableWords] = useState(0);
  const [jokers, setJokers] = useState<JokerInventory>({ balik: 0, tekerlek: 0, lolipop: 0, degistirme: 0, karistirma: 0, parti: 0 });
  const [activeJoker, setActiveJokerState] = useState<JokerKey | null>(null);
  const [swapFirst, setSwapFirst] = useState<Position | null>(null);
  const [loading, setLoading] = useState(true);

  const [comboVisible, setComboVisible] = useState(false);
  const [comboWord, setComboWord] = useState('');
  const [comboPoints, setComboPoints] = useState(0);
  const [comboCount, setComboCount] = useState(1);
  const [currentWord, setCurrentWord] = useState('');

  // Joker flash animasyonu
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const [flashColor, setFlashColor] = useState<string>('#ffffff');

  const finishedRef = useRef(false);

  const playJokerFlash = useCallback((key: JokerKey) => {
    setFlashColor(JOKER_FLASH_COLORS[key] ?? '#ffffff');
    flashOpacity.setValue(0);
    Animated.sequence([
      Animated.timing(flashOpacity, {
        toValue: 0.4,
        duration: 200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(flashOpacity, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [flashOpacity]);

  useEffect(() => {
    const DEFAULT_INV: JokerInventory = { balik: 0, tekerlek: 0, lolipop: 0, degistirme: 0, karistirma: 0, parti: 0 };
    const withTimeout = <T,>(p: Promise<T>, ms: number, fallback: T): Promise<T> =>
      Promise.race([p, new Promise<T>(res => setTimeout(() => res(fallback), ms))]);

    async function init() {
      try { await withTimeout(loadDictionary(), 1000, undefined as any); } catch {}
      const inv = await withTimeout(getJokers().catch(() => DEFAULT_INV), 2000, DEFAULT_INV);
      const g = await generateGrid(level);
      const state = initGame(g, level, inv);
      setGrid(g);
      setMovesLeft(state.movesLeft);
      setJokers(inv);
      setLoading(false);
    }

    init().catch(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  // Grid her değiştiğinde kelime sayısını arka planda hesapla (UI render bitmeden başlatma).
  useEffect(() => {
    if (!grid) return;
    const timer = setTimeout(() => {
      setAvailableWords(countAvailableWords(grid));
    }, 80);
    return () => clearTimeout(timer);
  }, [grid]);

  const handlePathUpdate = useCallback((path: Position[]) => {
    setSelectedPath(path);
    if (grid && path.length > 0) {
      const word = path.map(p => grid[p.row][p.col].letter).join('');
      setCurrentWord(word);
    } else {
      setCurrentWord('');
    }
  }, [grid]);

  const handleWordComplete = useCallback(() => {
    if (!grid) {
      setSelectedPath([]);
      setCurrentWord('');
      return;
    }
    if (selectedPath.length < 3) {
      setSelectedPath([]);
      setCurrentWord('');
      return;
    }

    const word = selectedPath.map(p => grid[p.row][p.col].letter).join('');
    const valid = validateWord(word, selectedPath);

    if (valid) {
      const { total, comboCount: cc } = calcTotalScore(word);
      const lastPos = selectedPath[selectedPath.length - 1];
      const newPower = getSpecialPowerForLength(selectedPath.length);

      const triggeredSet = new Set<string>();
      for (const p of selectedPath) {
        const cell = grid[p.row][p.col];
        if (cell.specialPower) {
          const affected = triggerSpecialPower(grid, p, cell.specialPower);
          for (const a of affected) {
            triggeredSet.add(`${a.row},${a.col}`);
          }
        }
      }

      const removedMap = new Map<string, Position>();
      for (const p of selectedPath) removedMap.set(`${p.row},${p.col}`, p);
      for (const key of triggeredSet) {
        const [r, c] = key.split(',').map(Number);
        removedMap.set(key, { row: r, col: c });
      }

      // Son harf yerinde kalacaksa removedMap'ten çıkar
      if (newPower) {
        removedMap.delete(`${lastPos.row},${lastPos.col}`);
      }

      const removed = Array.from(removedMap.values());

      let newGrid = applyGravityAndRefill(grid, removed);

      if (newPower) {
        // Orijinal harf korunuyor, sadece specialPower ekleniyor
        newGrid[lastPos.row][lastPos.col] = {
          ...grid[lastPos.row][lastPos.col],
          specialPower: newPower,
        };
      }

      newGrid = reshuffleIfNeeded(newGrid);

      applyWordResult(word, total);
      updateGrid(newGrid);

      setGrid(newGrid);
      setScore(s => s + total);
      setMovesLeft(m => m - 1);
      setComboWord(word);
      setComboPoints(total);
      setComboCount(cc);
      setComboVisible(false);
      setTimeout(() => setComboVisible(true), 50);

      if (isGameOver()) finishGame();
    } else {
      applyFailedAttempt();
      setMovesLeft(m => m - 1);
      if (isGameOver()) finishGame();
    }

    setSelectedPath([]);
    setCurrentWord('');
  }, [grid, selectedPath]);

  const finishGame = useCallback(async () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const elapsed = getElapsedSeconds();
    const gs = getGameState();
    await saveGame({
      level,
      score: gs?.score ?? score,
      wordCount: gs?.wordCount ?? 0,
      longestWord: gs?.longestWord ?? '',
      durationSeconds: elapsed,
    });
    clearGame();
    Alert.alert(
      'Oyun Bitti!',
      `Puan: ${gs?.score ?? score}\nKelime: ${gs?.wordCount ?? 0}\nEn Uzun: ${gs?.longestWord ?? '-'}`,
      [{ text: 'Ana Menü', onPress: () => navigation.popToTop() }],
      { cancelable: false },
    );
  }, [score, level, navigation]);

  const handleBack = () => {
    Alert.alert(
      'Oyundan Çık',
      'Oyundan çıkmak istediğinize emin misiniz?',
      [
        { text: 'Hayır', style: 'cancel' },
        {
          text: 'Evet', style: 'destructive', onPress: async () => {
            await finishGame();
          },
        },
      ],
    );
  };

  const cancelJoker = useCallback(() => {
    setActiveJokerState(null);
    setActiveJoker(null);
    setSwapFirst(null);
  }, []);

  const handleJokerSelect = (key: JokerKey) => {
    if (activeJoker === key) {
      cancelJoker();
    } else {
      setSelectedPath([]);
      setCurrentWord('');
      setSwapFirst(null);
      setActiveJokerState(key);
      setActiveJoker(key);

      if (key === 'karistirma' || key === 'parti' || key === 'balik') {
        executeNonTargetedJoker(key);
      }
    }
  };

  const executeNonTargetedJoker = useCallback(async (key: JokerKey) => {
    if (!grid) return;
    const used = await useJoker(key);
    if (!used) {
      cancelJoker();
      return;
    }
    const size = grid.length;
    let newGrid: Grid = grid;

    if (key === 'karistirma') {
      const letters = grid.flat().map(c => c.letter);
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      let idx = 0;
      newGrid = grid.map(row => row.map(cell => ({ ...cell, letter: letters[idx++] })));
    } else if (key === 'parti') {
      const all: Position[] = [];
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) all.push({ row: r, col: c });
      newGrid = applyGravityAndRefill(grid, all);
      newGrid = newGrid.map(row => row.map(cell => ({ ...cell, specialPower: null as SpecialPowerType })));
    } else if (key === 'balik') {
      const count = Math.max(3, Math.floor(size * 1.5));
      const all = Array.from({ length: size * size }, (_, i) => ({ row: Math.floor(i / size), col: i % size }));
      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [all[i], all[j]] = [all[j], all[i]];
      }
      newGrid = applyGravityAndRefill(grid, all.slice(0, count));
    }

    newGrid = reshuffleIfNeeded(newGrid);
    updateGrid(newGrid);
    setGrid(newGrid);

    const inv = await getJokers();
    setJokers(inv);
    cancelJoker();
    playJokerFlash(key);
  }, [grid, cancelJoker, playJokerFlash]);

  const handleCellTap = useCallback(async (pos: Position) => {
    if (!grid || !activeJoker) return;

    if (activeJoker === 'lolipop') {
      const used = await useJoker('lolipop');
      if (!used) { cancelJoker(); return; }
      let newGrid = applyGravityAndRefill(grid, [pos]);
      newGrid = reshuffleIfNeeded(newGrid);
      updateGrid(newGrid);
      setGrid(newGrid);
      const inv = await getJokers();
      setJokers(inv);
      cancelJoker();
      playJokerFlash('lolipop');
      return;
    }

    if (activeJoker === 'tekerlek') {
      const used = await useJoker('tekerlek');
      if (!used) { cancelJoker(); return; }
      const size = grid.length;
      const affected: Position[] = [];
      const seen = new Set<string>();
      for (let c = 0; c < size; c++) {
        const k = `${pos.row},${c}`;
        if (!seen.has(k)) { seen.add(k); affected.push({ row: pos.row, col: c }); }
      }
      for (let r = 0; r < size; r++) {
        const k = `${r},${pos.col}`;
        if (!seen.has(k)) { seen.add(k); affected.push({ row: r, col: pos.col }); }
      }
      let newGrid = applyGravityAndRefill(grid, affected);
      newGrid = reshuffleIfNeeded(newGrid);
      updateGrid(newGrid);
      setGrid(newGrid);
      const inv = await getJokers();
      setJokers(inv);
      cancelJoker();
      playJokerFlash('tekerlek');
      return;
    }

    if (activeJoker === 'degistirme') {
      if (!swapFirst) {
        setSwapFirst(pos);
        return;
      }
      if (swapFirst.row === pos.row && swapFirst.col === pos.col) {
        setSwapFirst(null);
        return;
      }
      const dr = Math.abs(swapFirst.row - pos.row);
      const dc = Math.abs(swapFirst.col - pos.col);
      if (dr > 1 || dc > 1) {
        Alert.alert('Geçersiz', 'İki harfin birbirine komşu olması gerekiyor.');
        setSwapFirst(null);
        return;
      }
      const used = await useJoker('degistirme');
      if (!used) { cancelJoker(); return; }
      const newGrid = grid.map(row => row.map(c => ({ ...c })));
      const a = newGrid[swapFirst.row][swapFirst.col];
      const b = newGrid[pos.row][pos.col];
      const tmp = a.letter;
      newGrid[swapFirst.row][swapFirst.col] = { ...a, letter: b.letter };
      newGrid[pos.row][pos.col] = { ...b, letter: tmp };
      const fixed = reshuffleIfNeeded(newGrid);
      updateGrid(fixed);
      setGrid(fixed);
      const inv = await getJokers();
      setJokers(inv);
      cancelJoker();
      playJokerFlash('degistirme');
      return;
    }
  }, [grid, activeJoker, swapFirst, cancelJoker, playJokerFlash]);

  if (loading || !grid) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Oyun hazırlanıyor...</Text>
      </View>
    );
  }

  const LEVEL_LABELS: Record<GridLevel, string> = { easy: 'KOLAY', medium: 'ORTA', hard: 'ZOR' };
  const jokerMode = activeJoker !== null && (activeJoker === 'lolipop' || activeJoker === 'tekerlek' || activeJoker === 'degistirme');
  const highlightedCells: Position[] = swapFirst ? [swapFirst] : [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.stats}>
          <Text style={styles.stat}>🏆 {score}</Text>
          <Text style={styles.stat}>🔄 {movesLeft}</Text>
          <Text style={styles.stat}>💡 {availableWords}</Text>
        </View>
        <Text style={styles.levelBadge}>{LEVEL_LABELS[level]}</Text>
      </View>

      <View style={styles.wordRow}>
        {jokerMode ? (
          <Text style={styles.jokerHint}>
            {activeJoker === 'degistirme'
              ? (swapFirst ? 'İkinci harfi seç (komşu)' : 'İlk harfi seç')
              : 'Hedef harfi seç'}
          </Text>
        ) : (
          <Text style={styles.currentWord}>
            {currentWord.length > 0 ? currentWord : '...'}
          </Text>
        )}
      </View>

      <View style={styles.gridContainer}>
        <GridView
          grid={grid}
          selectedPath={selectedPath}
          onPathUpdate={handlePathUpdate}
          onWordComplete={handleWordComplete}
          onCellTap={handleCellTap}
          jokerMode={jokerMode}
          highlightedCells={highlightedCells}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.jokerFlash,
            { backgroundColor: flashColor, opacity: flashOpacity },
          ]}
        />
        <ComboDisplay
          word={comboWord}
          points={comboPoints}
          comboCount={comboCount}
          visible={comboVisible}
        />
      </View>

      <JokerBar
        inventory={jokers}
        activeJoker={activeJoker}
        onSelect={handleJokerSelect}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  loading: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#fff', fontSize: 18 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8,
  },
  backBtn: { padding: 8 },
  backText: { color: '#e94560', fontSize: 22, fontWeight: 'bold' },
  stats: { flexDirection: 'row', gap: 16 },
  stat: { color: '#fff', fontSize: 15, fontWeight: '600' },
  levelBadge: { color: '#aaa', fontSize: 13, fontWeight: '600' },
  wordRow: {
    alignItems: 'center', paddingVertical: 6,
    borderBottomWidth: 1, borderBottomColor: '#0f3460',
  },
  currentWord: { color: '#e94560', fontSize: 20, fontWeight: 'bold', letterSpacing: 4 },
  jokerHint: { color: '#f1c40f', fontSize: 16, fontWeight: 'bold' },
  gridContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  jokerFlash: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: 8,
  },
});
