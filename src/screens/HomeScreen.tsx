import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
  TextInput, Modal,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { setUsername } from '../store/userStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ route, navigation }: Props) {
  const [username, setUsernameState] = useState(route.params.username);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputVal, setInputVal] = useState('');

  const handleUsernamePress = () => {
    setInputVal(username);
    setModalVisible(true);
  };

  const handleSaveName = async () => {
    const trimmed = inputVal.trim();
    if (trimmed.length >= 2) {
      await setUsername(trimmed);
      setUsernameState(trimmed);
    }
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleUsernamePress} style={styles.usernameBtn}>
        <Text style={styles.username}>👤 {username}</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Word Crush</Text>

      <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('GameSetup')} activeOpacity={0.8}>
        <Text style={styles.menuText}>🎮  YENİ OYUN</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.menuBtn, styles.secondary]} onPress={() => navigation.navigate('Scoreboard')} activeOpacity={0.8}>
        <Text style={styles.menuText}>🏆  SKOR TABLOSU</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.menuBtn, styles.secondary]} onPress={() => navigation.navigate('Market')} activeOpacity={0.8}>
        <Text style={styles.menuText}>🛒  MARKET</Text>
      </TouchableOpacity>

      {/* Kullanıcı adı değiştirme modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Kullanıcı Adını Değiştir</Text>
            <TextInput
              style={styles.modalInput}
              value={inputVal}
              onChangeText={setInputVal}
              maxLength={20}
              autoFocus
              placeholderTextColor="#888"
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalCancel}>
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveName} style={styles.modalSave}>
                <Text style={styles.modalSaveText}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 24 },
  usernameBtn: { position: 'absolute', top: 56, left: 24 },
  username: { color: '#e94560', fontSize: 15, fontWeight: '600' },
  title: { fontSize: 48, fontWeight: 'bold', color: '#e94560', marginBottom: 64 },
  menuBtn: {
    backgroundColor: '#e94560', borderRadius: 14,
    paddingVertical: 18, width: '85%', alignItems: 'center', marginBottom: 16,
  },
  secondary: { backgroundColor: '#16213e', borderWidth: 1.5, borderColor: '#e94560' },
  menuText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center' },
  modal: { backgroundColor: '#16213e', borderRadius: 16, padding: 24, width: '80%' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  modalInput: {
    backgroundColor: '#0f3460', color: '#fff', borderRadius: 10,
    padding: 12, fontSize: 16, borderWidth: 1, borderColor: '#e94560', marginBottom: 16,
  },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalCancel: { padding: 10 },
  modalCancelText: { color: '#aaa', fontSize: 15 },
  modalSave: { backgroundColor: '#e94560', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 20 },
  modalSaveText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
