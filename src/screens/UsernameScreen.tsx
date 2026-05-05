import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { setUsername } from '../store/userStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Username'>;

export default function UsernameScreen({ navigation }: Props) {
  const [name, setName] = useState('');

  const handleStart = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      Alert.alert('Uyarı', 'Lütfen en az 2 karakterli bir kullanıcı adı girin.');
      return;
    }
    await setUsername(trimmed);
    navigation.replace('Home', { username: trimmed });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>Word Crush</Text>
      <Text style={styles.subtitle}>Kelime oyununa hoş geldiniz!</Text>

      <TextInput
        style={styles.input}
        placeholder="Kullanıcı adınızı girin"
        placeholderTextColor="#888"
        value={name}
        onChangeText={setName}
        maxLength={20}
        autoFocus
        onSubmitEditing={handleStart}
      />

      <TouchableOpacity style={styles.button} onPress={handleStart} activeOpacity={0.8}>
        <Text style={styles.buttonText}>BAŞLA</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 42, fontWeight: 'bold', color: '#e94560', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#aaa', marginBottom: 48 },
  input: {
    width: '100%', backgroundColor: '#16213e', color: '#fff',
    borderRadius: 12, padding: 16, fontSize: 18,
    borderWidth: 1, borderColor: '#e94560', marginBottom: 24,
  },
  button: {
    backgroundColor: '#e94560', borderRadius: 12,
    paddingVertical: 16, paddingHorizontal: 48,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 18, letterSpacing: 2 },
});
