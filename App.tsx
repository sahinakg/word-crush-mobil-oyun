import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { GridLevel } from './src/engine/types';
import { getUsername } from './src/store/userStore';

import UsernameScreen from './src/screens/UsernameScreen';
import HomeScreen from './src/screens/HomeScreen';
import GameSetupScreen from './src/screens/GameSetupScreen';
import GameScreen from './src/screens/GameScreen';
import ScoreboardScreen from './src/screens/ScoreboardScreen';
import MarketScreen from './src/screens/MarketScreen';

export type RootStackParamList = {
  Username: undefined;
  Home: { username: string };
  GameSetup: undefined;
  Game: { level: GridLevel };
  Scoreboard: undefined;
  Market: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [initialRoute, setInitialRoute] = useState<'Username' | 'Home' | null>(null);
  const [savedUsername, setSavedUsername] = useState('');

  useEffect(() => {
    getUsername().then(name => {
      if (name) {
        setSavedUsername(name);
        setInitialRoute('Home');
      } else {
        setInitialRoute('Username');
      }
    });
  }, []);

  if (!initialRoute) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName={initialRoute}
            screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
          >
            <Stack.Screen name="Username" component={UsernameScreen} />
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              initialParams={{ username: savedUsername }}
            />
            <Stack.Screen name="GameSetup" component={GameSetupScreen} />
            <Stack.Screen name="Game" component={GameScreen} />
            <Stack.Screen name="Scoreboard" component={ScoreboardScreen} />
            <Stack.Screen name="Market" component={MarketScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
