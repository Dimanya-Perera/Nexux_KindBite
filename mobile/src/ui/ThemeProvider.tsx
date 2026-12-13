import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { palette } from './theme';

export type ThemePreference = 'light' | 'dark' | 'system';

const light = { ...palette, surface: palette.white, primaryText: palette.forest };
const dark: typeof light = {
  ...light, surface: '#15221C', primaryText: '#9CE3AC', tealInk: '#E5F2E9',
  mutedOlive: '#BCCDC1', captionSlate: '#B1C5B8', cream: '#27372B',
  cardBorder: '#43594A', chromeBorder: '#384D40', warmBorder: '#536449',
  navSurface: '#25372D', softNeutral: '#213128', softBorder: '#455D4E',
  petSage: '#304638', petLeaf: '#3A513E', petSand: '#4A402A',
  mint: '#294636', mintBorder: '#497958', divider: '#34483C',
  dangerTint: '#3F272B', dangerBorder: '#794A51', danger: '#FFADB1',
};
const Theme = createContext<{
  colors: typeof light;
  isDark: boolean;
  preference: ThemePreference;
  setPreference: (next: ThemePreference) => void;
  toggle: () => void;
}>({
  colors: light,
  isDark: false,
  preference: 'light',
  setPreference: () => {},
  toggle: () => {},
});
const key = 'kindbite.appearance';
export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('light');
  const touched = useRef(false);
  const latest = useRef<ThemePreference>('light');
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key).then(value => {
      if (active && !touched.current && (value === 'light' || value === 'dark' || value === 'system')) {
        latest.current = value;
        setPreferenceState(value);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const isDark = preference === 'dark' || (preference === 'system' && systemScheme === 'dark');
  function setPreference(next: ThemePreference) {
    touched.current = true;
    latest.current = next;
    setPreferenceState(next);
    writes.current = writes.current.then(() => AsyncStorage.setItem(key, next)).catch(() => {});
  }
  function toggle() {
    setPreference(isDark ? 'light' : 'dark');
  }
  return <Theme.Provider value={{ colors: isDark ? dark : light, isDark, preference, setPreference, toggle }}>
    <StatusBar style={isDark ? 'light' : 'dark'} />{children}
  </Theme.Provider>;
}
export const useTheme = () => useContext(Theme);
export function themedStyles<T>(make: (colors: typeof light) => T) {
  const styles = { light: make(light), dark: make(dark) };
  return function useStyles() { return styles[useTheme().isDark ? 'dark' : 'light']; };
}
