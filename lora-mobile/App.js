import React from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { AppRegistry } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { SplashScreen } from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    color: '#f1f5f9',
    fontSize: 16,
    marginTop: 16,
  },
});

AppRegistry.registerComponent('lora-mobile', () => App);