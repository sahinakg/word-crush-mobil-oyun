import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, GestureResponderEvent, Animated } from 'react-native';
import { Cell, Grid, Position } from '../engine/types';
import { SPECIAL_POWER_ICONS } from '../engine/specialPowers';

const { width: SCREEN_W } = Dimensions.get('window');
const PADDING = 8;

interface Props {
  grid: Grid;
  selectedPath: Position[];
  onPathUpdate: (path: Position[]) => void;
  onWordComplete: () => void;
  onCellTap?: (pos: Position) => void;
  jokerMode?: boolean;
  highlightedCells?: Position[];
  cellSize?: number;
}

function isSamePos(a: Position, b: Position) {
  return a.row === b.row && a.col === b.col;
}

function isAdjacent(a: Position, b: Position) {
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1 && !isSamePos(a, b);
}

export default function GridView({
  grid, selectedPath, onPathUpdate, onWordComplete,
  onCellTap, jokerMode, highlightedCells, cellSize,
}: Props) {
  const size = grid.length;
  const cs = cellSize ?? Math.floor((SCREEN_W - PADDING * 2) / size);
  const pathRef = useRef<Position[]>([]);
  const gridOrigin = useRef({ x: 0, y: 0 });
  const gridRef = useRef<View>(null);
  const tappedRef = useRef(false);

  const posFromPage = (pageX: number, pageY: number): Position | null => {
    const x = pageX - gridOrigin.current.x;
    const y = pageY - gridOrigin.current.y;
    const col = Math.floor(x / cs);
    const row = Math.floor(y / cs);
    if (row < 0 || row >= size || col < 0 || col >= size) return null;
    return { row, col };
  };

  const handleTouchStart = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    const pos = posFromPage(pageX, pageY);
    if (!pos) return;
    if (jokerMode) {
      tappedRef.current = true;
      return;
    }
    pathRef.current = [pos];
    onPathUpdate([pos]);
  };

  const handleTouchMove = (e: GestureResponderEvent) => {
    if (jokerMode) return;
    const { pageX, pageY } = e.nativeEvent;
    const pos = posFromPage(pageX, pageY);
    if (!pos) return;
    const current = pathRef.current;
    if (current.length === 0) {
      pathRef.current = [pos];
      onPathUpdate([pos]);
      return;
    }
    const last = current[current.length - 1];
    if (isSamePos(last, pos)) return;
    if (current.some(p => isSamePos(p, pos))) return;
    if (!isAdjacent(last, pos)) return;
    const newPath = [...current, pos];
    pathRef.current = newPath;
    onPathUpdate(newPath);
  };

  const handleTouchEnd = (e: GestureResponderEvent) => {
    if (jokerMode) {
      if (tappedRef.current && onCellTap) {
        const { pageX, pageY } = e.nativeEvent;
        const pos = posFromPage(pageX, pageY);
        if (pos) onCellTap(pos);
      }
      tappedRef.current = false;
      return;
    }
    if (pathRef.current.length > 0) {
      onWordComplete();
      pathRef.current = [];
    }
  };

  const selectedSet = new Set(selectedPath.map(p => `${p.row},${p.col}`));
  const highlightSet = new Set((highlightedCells ?? []).map(p => `${p.row},${p.col}`));

  return (
    <View
      ref={gridRef}
      style={[styles.grid, { width: cs * size, height: cs * size }, jokerMode && styles.gridJoker]}
      onLayout={() => {
        gridRef.current?.measure((_x, _y, _w, _h, px, py) => {
          gridOrigin.current = { x: px, y: py };
        });
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      {grid.map((row, r) =>
        row.map((cell, c) => {
          const selected = selectedSet.has(`${r},${c}`);
          const highlighted = highlightSet.has(`${r},${c}`);
          const selIdx = selectedPath.findIndex(p => p.row === r && p.col === c);
          return (
            <CellView
              key={`${r}-${c}`}
              cell={cell}
              size={cs}
              selected={selected}
              highlighted={highlighted}
              selIndex={selIdx}
              totalSelected={selectedPath.length}
            />
          );
        })
      )}
    </View>
  );
}

interface CellProps {
  cell: Cell;
  size: number;
  selected: boolean;
  highlighted: boolean;
  selIndex: number;
  totalSelected: number;
}

function CellView({ cell, size, selected, highlighted, selIndex, totalSelected }: CellProps) {
  const fontSize = Math.max(10, size * 0.38);
  const specialIcon = cell.specialPower ? SPECIAL_POWER_ICONS[cell.specialPower] : null;
  const selOpacity = selected ? 0.3 + 0.7 * ((selIndex + 1) / Math.max(totalSelected, 1)) : 0;

  const translateY = useRef(new Animated.Value(0)).current;
  const prevFallId = useRef(cell.fallId ?? 0);

  useEffect(() => {
    if (cell.fallId !== undefined && cell.fallId !== prevFallId.current) {
      prevFallId.current = cell.fallId;
      translateY.setValue(-size * 1.5);
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [cell.fallId, size, translateY]);

  return (
    <View style={[styles.cell, { width: size, height: size }]}>
      <Animated.View style={[
        styles.cellInner,
        selected && styles.cellSelected,
        highlighted && styles.cellHighlighted,
        cell.specialPower && styles.cellPower,
        { transform: [{ translateY }] },
      ]}>
        {selected && <View style={[styles.selOverlay, { opacity: selOpacity }]} />}
        <Text style={[styles.letter, { fontSize }]}>{cell.letter}</Text>
        {specialIcon && <Text style={styles.specialIcon}>{specialIcon}</Text>}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  gridJoker: { borderWidth: 2, borderColor: '#f1c40f', borderRadius: 8 },
  cell: { padding: 2 },
  cellInner: {
    flex: 1, borderRadius: 8, backgroundColor: '#16213e',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#0f3460',
  },
  cellSelected: { borderColor: '#e94560', borderWidth: 2 },
  cellHighlighted: { borderColor: '#f1c40f', borderWidth: 2, backgroundColor: '#2c3e50' },
  cellPower: { backgroundColor: '#0d2747' },
  selOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#e94560' },
  letter: { color: '#fff', fontWeight: 'bold', zIndex: 1 },
  specialIcon: { position: 'absolute', bottom: 2, right: 3, fontSize: 10, color: '#f1c40f' },
});
