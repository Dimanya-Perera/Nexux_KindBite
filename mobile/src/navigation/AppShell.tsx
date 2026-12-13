import { ProfileAvatar } from '@/features/profile/ProfileAvatar';
import { enterRolePreview } from '@/shared/recipientSession';
import { ThemeSwitch } from '@/ui/ThemeSwitch';
import { NotificationBell } from '@/ui/NotificationBell';
import { BackButton } from '@/ui/BackButton';
import { themedStyles, useTheme } from '@/ui/ThemeProvider';
import { Stack, useGlobalSearchParams, usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SideNavigation } from '@/features/profile/MenuScreen';
import { ProfileFooter } from '@/features/profile/ProfileFooter';
import { RoleHomeFooter, RoleHomeHeader } from '@/features/home/RoleHomeChrome';
import { isRole, type Role } from '@/shared/roles';
import { AppText } from '@/ui';
import { layout } from '@/ui/theme';

const tabs = [
  { href: '/home', label: 'Home' },
  { href: '/pet', label: 'Pet' },
  { href: '/community/leaderboard', label: 'Leaderboard' },
] as const;

export function AppShell() {
  const styles = useStyles();
  const { isDark, colors } = useTheme();
  const pathname = usePathname();
  const { pet } = useGlobalSearchParams<{ pet?: string }>();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const isProfile = pathname === '/profile';
  const isPet = pathname === '/pet' || pathname === '/pet/shop';
  const isLeaderboard = pathname === '/community/leaderboard';
  // Frame 16 carries its own header, so the shared header steps aside there.
  const isSettings = pathname === '/community/settings';
  const isCompletion = pathname === '/completion';
  const isRecipient = pathname === '/recipient' || pathname.startsWith('/recipient/');
  const inHome = pathname === '/home' || pathname.startsWith('/home/');
  const role = pathname.startsWith('/home/') ? pathname.slice('/home/'.length) : null;
  const isRoleHome = isRole(role);
  const withoutPet = role === 'recipient' && pet === 'none';
  const [lastRoleHome, setLastRoleHome] = useState<{ role: Role; withoutPet: boolean } | null>(null);
  useEffect(() => {
    if (isRole(role)) {
      enterRolePreview(role);
      setLastRoleHome({ role, withoutPet });
    }
  }, [role, withoutPet]);

  function openHome() {
    if (inHome) return;
    if (!lastRoleHome) {
      router.navigate('/home');
      return;
    }
    router.dismissTo({
      pathname: '/home/[role]',
      params: {
        role: lastRoleHome.role,
        ...(lastRoleHome.withoutPet ? { pet: 'none' } : {}),
      },
    });
  }
  const showTabs = inHome || tabs.some(({ href }) => href === pathname);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  return (
    <View style={styles.frame}>
      {!isSettings && (
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
          {isRoleHome ? (
            <RoleHomeHeader onHome={openHome} onMenu={() => setMenuOpen(true)} onProfile={() => router.navigate('/profile')} />
          ) : (
            <View style={styles.headerRow}>
              {(showTabs || isPet || isRecipient || isCompletion)
                ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Open menu"
                    onPress={() => setMenuOpen(true)} style={styles.action}>
                    <Image source={require('@/features/profile/assets/menu.png')} style={[styles.menuIcon, isDark && { tintColor: colors.tealInk }]} />
                  </Pressable>
                )
                : <BackButton onPress={goBack} />}
              {isLeaderboard ? (
                <View style={styles.titleSlot}>
                  <AppText role="pageHeading" tone="brand">Leaderboard</AppText>
                </View>
              ) : isPet ? (
                <View style={styles.content}>
                  <AppText role="subheading" tone="brand">Pet</AppText>
                </View>
              ) : (
                <Pressable accessibilityRole="button" accessibilityLabel="KindBite Home" onPress={openHome} style={styles.brand}>
                  <AppText numberOfLines={1} role="subheading" tone="brand">KindBite</AppText>
                </Pressable>
              )}
              <View style={styles.headerActions}>
                <ThemeSwitch />
                <NotificationBell source={require('./bell.png')} size={22} />
                {!isProfile && <ProfileAvatar onPress={() => router.navigate('/profile')} />}
              </View>
            </View>
          )}
        </SafeAreaView>
      )}
      <View style={styles.content}>
        <Stack screenOptions={{ headerShown: false, contentStyle: styles.frame }} />
      </View>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.footer}>
        {(pathname === '/profile' || isRecipient || isCompletion) && <ProfileFooter onHomePress={openHome} />}
        {(isPet || isLeaderboard) && (
          <ProfileFooter
            activeTab={isLeaderboard ? '/community/leaderboard' : '/pet'}
            onHomePress={openHome}
          />
        )}
        {isRoleHome && <RoleHomeFooter withoutPet={withoutPet} />}
        {showTabs && !isPet && !isRoleHome && !isLeaderboard && (
          <View style={styles.tabRow} accessibilityRole="tablist">
            {tabs.map(({ href, label }) => {
              const selected = href === '/home' ? inHome : pathname === href;
              return (
                <Pressable
                  key={href}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    if (href === '/home') openHome();
                    else if (!selected) router.replace(href);
                  }}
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

const useStyles = themedStyles(palette => StyleSheet.create({
  frame: { flex: 1, backgroundColor: palette.surface },
  content: { flex: 1 },
  header: { backgroundColor: palette.surface, borderBottomWidth: 1, borderColor: palette.chromeBorder },
  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, gap: 6, minHeight: 52,
  },
  titleSlot: { flex: 1, minWidth: 0, justifyContent: 'center' },
  action: {
    alignItems: 'center', justifyContent: 'center',
    minWidth: layout.minimumTouchTarget, minHeight: layout.minimumTouchTarget,
  },
  brand: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  headerActions: { flexShrink: 0, flexDirection: 'row', alignItems: 'center' },
  menuIcon: { width: 20, height: 20 },
  footer: { backgroundColor: palette.surface },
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
}));
