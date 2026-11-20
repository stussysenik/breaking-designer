import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@move/design';
import { StageNav } from '../src/shell/StageNav';
import { MoveStoreProvider, useMove } from '../src/state/MoveStore';

function Shell() {
  const { appearance } = useMove();
  return (
    <SafeAreaProvider>
      <ThemeProvider appearance={appearance}>
        <StatusBar style={appearance} />
        <StageNav />
        <Slot />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  return (
    <MoveStoreProvider>
      <Shell />
    </MoveStoreProvider>
  );
}
