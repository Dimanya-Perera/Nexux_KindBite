import { Stack, usePathname, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SideNavigation } from '@/features/profile/MenuScreen';
import { ProfileFooter } from '@/features/profile/ProfileFooter';
import { AppText } from '@/ui';
import { layout, palette } from '@/ui/theme';

const tabs = [
  { href: '/home', label: 'Home' },
  { href: '/pet', label: 'Pet' },
  { href: '/community/leaderboard', label: 'Leaderboard' },
] as const;

export function AppShell() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const isPet = pathname === '/pet' || pathname === '/pet/shop';
  const inHome = pathname === '/home' || pathname.startsWith('/home/');
  const showTabs = inHome || tabs.some(({ href }) => href === pathname);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  return (
    <View style={styles.frame}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
        <View style={styles.headerRow}>
          {(showTabs || isPet)
            ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Open menu"
                onPress={() => setMenuOpen(true)} style={styles.action}>
                <Image source={require('@/features/profile/assets/menu.png')} style={styles.menuIcon} />
              </Pressable>
            )
            : <HeaderAction label="Back" onPress={goBack} />}
          <View style={isPet ? styles.content : undefined}><AppText role="subheading" tone="brand">{isPet ? 'Pet' : 'KindBite'}</AppText></View>
          {isPet ? <Image accessibilityLabel="Notifications" source={require('@/features/pet/assets/NotificationBell.png')} style={styles.menuIcon}/> : <HeaderAction label="Profile" onPress={() => router.navigate('/profile')} />}
        </View>
      </SafeAreaView>
      <View style={styles.content}>
        <Stack screenOptions={{ headerShown: false, contentStyle: styles.frame }} />
      </View>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.footer}>
        {pathname === '/profile' && <ProfileFooter />}
        {pathname === '/pet' && <ProfileFooter activeTab="/pet" />}
        {showTabs && !isPet && (
          <View style={styles.tabRow} accessibilityRole="tablist">
            {tabs.map(({ href, label }) => {
              const selected = href === '/home' ? inHome : pathname === href;
              return (
                <Pressable
                  key={href}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  onPress={() => { if (!selected) router.replace(href); }}
                  style={[styles.tab, selected && styles.selectedTab]}
                >
                  <AppText role="navigation" tone={selected ? 'inverse' : 'default'}>{label}</AppText>
                </Pressable>
              );
            })}
          </View>
        )}
      </SafeAreaView>
      {menuOpen && (
        <SideNavigation
          onClose={() => setMenuOpen(false)}
          onNavigate={(destination) => {
            setMenuOpen(false);
            router.push(destination);
          }}
        />
      )}
    </View>
  );
}

function HeaderAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.action}>
      <AppText role="secondaryBody" tone="brand">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: palette.white },
  content: { flex: 1 },
  header: { backgroundColor: palette.white, borderBottomWidth: 1, borderColor: palette.chromeBorder },
  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: layout.screenSideMargin, gap: layout.spacing[1],
  },
  action: {
    alignItems: 'center', justifyContent: 'center',
    minWidth: layout.minimumTouchTarget, minHeight: layout.minimumTouchTarget,
  },
  menuIcon: { width: 20, height: 20 },
  footer: { backgroundColor: palette.white },
  tabRow: {
    flexDirection: 'row', backgroundColor: palette.navSurface, borderRadius: layout.cardRadius,
    marginHorizontal: layout.screenSideMargin, marginBottom: layout.spacing[1],
    padding: layout.spacing[0], gap: layout.spacing[0],
  },
  tab: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    minHeight: layout.minimumTouchTarget, borderRadius: layout.buttonRadius,
    paddingVertical: layout.spacing[0],
  },
  selectedTab: { backgroundColor: palette.forest },
});
