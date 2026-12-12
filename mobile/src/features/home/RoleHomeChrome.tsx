import { ProfileAvatar } from '@/features/profile/ProfileAvatar';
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
          <Text numberOfLines={1} style={[styles.brandLabel, isDark && { color: colors.tealInk }]}>KindBite</Text>
        </Pressable>
      </View>
      <View style={styles.headerActions}>
        <ThemeSwitch />
        <Image source={require('./assets/bell.png')} style={[styles.bell, isDark && { tintColor: colors.tealInk }]} accessible accessibilityLabel="Notifications" />
        <ProfileAvatar onPress={onProfile} />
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 64, paddingHorizontal: 12, borderBottomWidth: 1, gap: 4 },
  brand: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandLink: { flexShrink: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  menu: { width: 32, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { width: 20, height: 20, resizeMode: 'contain' },
  logo: { position: 'relative', width: 28, height: 28, overflow: 'hidden' },
  logoArtwork: { position: 'absolute', width: '206.44%', height: '214.2%', left: '-54.13%', top: '-56.26%' },
  brandLabel: { flexShrink: 1, fontFamily: fontKey('Playpen Sans', 700), fontSize: 22, color: '#000' },
  headerActions: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
  bell: { width: 30, height: 30, resizeMode: 'contain' },
  footer: { paddingTop: 8, paddingBottom: 16, paddingHorizontal: 36 },
  pill: { minHeight: 64, flexDirection: 'row', alignItems: 'center', borderRadius: 100, paddingHorizontal: 3, paddingVertical: 5, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#efefef', boxShadow: '0px 8px 24px #00000014' },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 100 },
  activeTab: { borderWidth: 2, borderColor: '#78c562', backgroundColor: '#156730' },
  tabLabel: { fontFamily: fontKey('Playpen Sans', 500), fontSize: 12, textAlign: 'center' },
  activeLabel: { fontFamily: fontKey('Playpen Sans', 700), color: '#fff' },
});
