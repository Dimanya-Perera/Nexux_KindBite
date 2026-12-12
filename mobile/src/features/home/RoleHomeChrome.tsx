import { ThemeSwitch } from '@/ui/ThemeSwitch';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/ui/ThemeProvider';
import { fontKey } from '@/ui/theme';

export function RoleHomeHeader({ onHome, onMenu, onProfile }: {
  onHome: () => void; onMenu: () => void; onProfile: () => void;
}) {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.header, { borderColor: colors.chromeBorder }]}>
      <View style={styles.brand}>
        <Pressable accessibilityRole="button" accessibilityLabel="Open menu" hitSlop={{ left: 6, right: 6 }} onPress={onMenu} style={styles.menu}>
          <Image source={require('./assets/menu.png')} style={[styles.menuIcon, isDark && { tintColor: colors.tealInk }]} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="KindBite Home" onPress={onHome} style={styles.brandLink}>
          <View style={styles.logo}>
            <Image source={require('./assets/logo.png')} resizeMode="stretch" style={styles.logoArtwork} />
          </View>
          <Text style={[styles.brandLabel, isDark && { color: colors.tealInk }]}>KindBite</Text>
        </Pressable>
      </View>
      <View style={styles.headerActions}>
        <ThemeSwitch />
        <Image source={require('./assets/bell.png')} style={[styles.bell, isDark && { tintColor: colors.tealInk }]} accessible accessibilityLabel="Notifications" />
        <Pressable accessibilityRole="button" accessibilityLabel="Profile" onPress={onProfile} style={styles.profile}>
          <Image source={require('./assets/profile-avatar.png')} style={styles.avatar} />
        </Pressable>
      </View>
    </View>
  );
}

const tabs = [
  { label: 'Pet', icon: require('./assets/pet.png'), size: 13.75 },
  { label: 'Home', icon: require('./assets/home.png'), size: 16.03 },
  { label: 'Leaderboard', icon: require('./assets/leaderboard.png'), size: 14.75 },
] as const;

export function RoleHomeFooter({ withoutPet }: { withoutPet: boolean }) {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.footer}>
      <View accessibilityRole="tablist" style={[styles.pill, isDark && { backgroundColor: colors.navSurface, borderColor: colors.chromeBorder }]}>
        {tabs.map(({ label, icon, size }) => {
          const selected = label === 'Home';
          return (
            <Pressable
              key={label}
              accessibilityRole="tab"
              aria-selected={selected}
              onPress={selected ? undefined : () => router.navigate(label === 'Pet'
                ? withoutPet ? '/account' : '/pet'
                : '/community/leaderboard')}
              style={[styles.tab, selected && styles.activeTab]}
            >
              <Image source={icon} resizeMode="contain" style={{ width: size, height: size }} />
              <Text style={[styles.tabLabel, { color: colors.mutedOlive }, selected && styles.activeLabel]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 64, paddingHorizontal: 16, borderBottomWidth: 1 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandLink: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  menu: { width: 32, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { width: 20, height: 20, resizeMode: 'contain' },
  logo: { position: 'relative', width: 28, height: 28, overflow: 'hidden' },
  logoArtwork: { position: 'absolute', width: '206.44%', height: '214.2%', left: '-54.13%', top: '-56.26%' },
  brandLabel: { fontFamily: fontKey('Playpen Sans', 700), fontSize: 22, color: '#000' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10, width: 90 },
  bell: { width: 38, height: 30, resizeMode: 'contain' },
  profile: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 20, borderColor: '#d0d0d1', borderWidth: 1.5, resizeMode: 'cover' },
  footer: { paddingTop: 8, paddingBottom: 16, paddingHorizontal: 36 },
  pill: { minHeight: 64, flexDirection: 'row', alignItems: 'center', borderRadius: 100, paddingHorizontal: 3, paddingVertical: 5, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#efefef', boxShadow: '0px 8px 24px #00000014' },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 100 },
  activeTab: { borderWidth: 2, borderColor: '#78c562', backgroundColor: '#156730' },
  tabLabel: { fontFamily: fontKey('Playpen Sans', 500), fontSize: 12, textAlign: 'center' },
  activeLabel: { fontFamily: fontKey('Playpen Sans', 700), color: '#fff' },
});
