import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  languageOptions,
  loadLanguage,
  saveLanguage,
  type LanguageCode,
} from '@/features/account/languagePreference';
import { useTheme } from '@/ui/ThemeProvider';
import { fontKey, palette } from '@/ui/theme';
import { useEffect } from 'react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'two-step-check',
    question: 'How does the 2-step AI & Volunteer food check work?',
    answer:
      'Step 1 scans donor photos and expiry labels via AI. Step 2 requires volunteers to verify freshness, seal, and temperature before scanning the pickup QR.',
  },
  {
    id: 'anonymous-identity',
    question: 'How do Recipients keep their identity hidden?',
    answer:
      'Recipients can enable Anonymous Map Identity during registration or in Profile settings so only their general pickup area is shown.',
  },
  {
    id: 'kindness-coins',
    question: 'How are Kindness Coins earned and spent?',
    answer:
      'Donors and volunteers earn Kindness Coins for verified food rescues and deliveries. Recipients use coins to request available meals.',
  },
  {
    id: 'late-night',
    question: 'What happens to unclaimed food late at night?',
    answer:
      'Unclaimed surplus food late at night can be routed to registered partner farms or animal care centres so nothing goes to waste.',
  },
];

export function SupportScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('two-step-check');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [activeModal, setActiveModal] = useState<'safety' | 'report' | 'chat' | null>(null);
  const [reportNote, setReportNote] = useState('');
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    void loadLanguage().then(value => {
      if (value) setLanguage(value);
    }).catch(() => {});
  }, []);

  const cycleLanguage = () => {
    const idx = languageOptions.findIndex(item => item.code === language);
    const next = languageOptions[(idx + 1) % languageOptions.length].code;
    setLanguage(next);
    void saveLanguage(next);
  };

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      item =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q),
    );
  }, [query]);

  const colors = isDark
    ? {
        bg: '#15221C',
        card: '#1E2E26',
        border: '#384D40',
        ink: '#E5F2E9',
        muted: '#B1C5B8',
        brand: '#9CE3AC',
        safetyBg: '#21382B',
        safetyBorder: '#3C6A4E',
        reportBg: '#3A2E1E',
        reportBorder: '#7A5D35',
        reportInk: '#F6BA6F',
        faqExpandedBg: '#21382B',
        faqExpandedBorder: '#3C6A4E',
        assistBg: '#21382B',
        assistBorder: '#497958',
        buttonBg: palette.forest,
        buttonInk: '#FFFFFF',
      }
    : {
        bg: '#FBF9F6',
        card: '#FFFFFF',
        border: '#E5EAE2',
        ink: '#173D2E',
        muted: '#526257',
        brand: palette.forest,
        safetyBg: '#EAF4EE',
        safetyBorder: '#B9D6C2',
        reportBg: '#FDF2E4',
        reportBorder: '#F2CFA3',
        reportInk: '#D97706',
        faqExpandedBg: '#ECF4EE',
        faqExpandedBorder: '#C1DAC9',
        assistBg: '#EFF6F1',
        assistBorder: palette.forest,
        buttonBg: palette.forest,
        buttonInk: '#FFFFFF',
      };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={goBack}
          style={[styles.backPill, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.backArrow, { color: colors.ink }]}>←</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink }]}>Help & Support</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change language"
          onPress={cycleLanguage}
          style={[styles.langChip, { backgroundColor: '#ECEFE8' }]}
        >
          <Text style={[styles.langText, { color: palette.forest }]}>
            {language.toUpperCase()}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            accessibilityLabel="Search help topics"
            placeholder="Search food safety rules, QR scan, coins..."
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            style={[styles.searchInput, { color: colors.ink }]}
            underlineColorAndroid="transparent"
          />
        </View>

        <View style={styles.quickRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveModal('safety')}
            style={[
              styles.quickCard,
              { backgroundColor: colors.safetyBg, borderColor: colors.safetyBorder },
            ]}
          >
            <Text style={[styles.quickTitle, { color: colors.brand }]}>
              🛡️ Food Safety Guide
            </Text>
            <Text style={[styles.quickSub, { color: colors.muted }]}>
              2-hour rule & packaging checks
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setReportSent(false);
              setReportNote('');
              setActiveModal('report');
            }}
            style={[
              styles.quickCard,
              { backgroundColor: colors.reportBg, borderColor: colors.reportBorder },
            ]}
          >
            <Text style={[styles.quickTitle, { color: colors.reportInk }]}>
              ⚠️ Report Run Issue
            </Text>
            <Text style={[styles.quickSub, { color: colors.muted }]}>
              Delayed pickup or unsafe listing
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Common Questions</Text>

        <View style={styles.faqList}>
          {filteredFaqs.map(item => {
            const expanded = expandedId === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setExpandedId(current => (current === item.id ? null : item.id))}
                style={[
                  styles.faqCard,
                  {
                    backgroundColor: expanded ? colors.faqExpandedBg : colors.card,
                    borderColor: expanded ? colors.faqExpandedBorder : colors.border,
                  },
                ]}
              >
                <View style={styles.faqHeader}>
                  <Text
                    style={[
                      styles.faqQuestion,
                      { color: expanded ? colors.brand : colors.ink },
                    ]}
                  >
                    {item.question}
                  </Text>
                  <Text style={[styles.faqChevron, { color: expanded ? colors.brand : colors.muted }]}>
                    {expanded ? '▲' : '▼'}
                  </Text>
                </View>
                {expanded ? (
                  <Text style={[styles.faqAnswer, { color: colors.muted }]}>
                    {item.answer}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
          {filteredFaqs.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              No matching help topics found. Try Live Assistance below.
            </Text>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.footerWrap}>
        <View
          style={[
            styles.assistCard,
            { backgroundColor: colors.assistBg, borderColor: colors.assistBorder },
          ]}
        >
          <Text style={[styles.assistTitle, { color: colors.brand }]}>
            🎧 Need Live Assistance?
          </Text>
          <Text style={[styles.assistSub, { color: colors.muted }]}>
            Our community safety team is available 7 AM – 11 PM (EN / සිං / தமிழ்)
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveModal('chat')}
            style={[styles.chatButton, { backgroundColor: colors.buttonBg }]}
          >
            <Text style={[styles.chatButtonLabel, { color: colors.buttonInk }]}>
              Chat with Support
            </Text>
          </Pressable>
        </View>
      </View>

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {activeModal === 'safety' ? (
              <>
                <Text style={[styles.modalTitle, { color: colors.ink }]}>Food Safety Guide</Text>
                <Text style={[styles.modalBody, { color: colors.muted }]}>
                  • Prepared meals must be packed cleanly and handed over within 2 hours of preparation.{'\n'}
                  • Packaged items must have intact seals and visible expiry dates.{'\n'}
                  • Volunteers must complete the visual & temperature check before scanning the pickup QR.
                </Text>
              </>
            ) : activeModal === 'report' ? (
              <>
                <Text style={[styles.modalTitle, { color: colors.ink }]}>Report Run Issue</Text>
                {reportSent ? (
                  <Text style={[styles.modalBody, { color: colors.brand }]}>
                    Thank you. Your report has been logged for our community safety team.
                  </Text>
                ) : (
                  <>
                    <Text style={[styles.modalBody, { color: colors.muted }]}>
                      Describe a delayed pickup, unsafe listing, or handover issue:
                    </Text>
                    <TextInput
                      placeholder="Enter details..."
                      placeholderTextColor={colors.muted}
                      value={reportNote}
                      onChangeText={setReportNote}
                      multiline
                      style={[
                        styles.reportInput,
                        { color: colors.ink, borderColor: colors.border },
                      ]}
                    />
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setReportSent(true)}
                      style={[styles.chatButton, { backgroundColor: colors.buttonBg, marginTop: 10 }]}
                    >
                      <Text style={[styles.chatButtonLabel, { color: colors.buttonInk }]}>
                        Submit Report
                      </Text>
                    </Pressable>
                  </>
                )}
              </>
            ) : (
              <>
                <Text style={[styles.modalTitle, { color: colors.ink }]}>Live Support</Text>
                <Text style={[styles.modalBody, { color: colors.muted }]}>
                  You are connected to KindBite Community Support (7 AM – 11 PM). A coordinator will reply shortly.
                </Text>
              </>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => setActiveModal(null)}
              style={[styles.closeButton, { borderColor: colors.border }]}
            >
              <Text style={[styles.closeLabel, { color: colors.ink }]}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  backPill: {
    width: 44,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { fontSize: 16, fontFamily: fontKey('Playpen Sans', 600) },
  headerTitle: { fontSize: 18, fontFamily: fontKey('Playpen Sans', 700) },
  langChip: {
    width: 42,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: { fontSize: 12, fontFamily: fontKey('Playpen Sans', 700) },
  scrollContent: { paddingHorizontal: 18, paddingBottom: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    gap: 8,
    marginTop: 6,
  },
  searchIcon: { fontSize: 14 },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: fontKey('Playpen Sans', 400),
  },
  quickRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  quickCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  quickTitle: {
    fontSize: 13,
    fontFamily: fontKey('Playpen Sans', 700),
  },
  quickSub: {
    fontSize: 11.5,
    lineHeight: 16,
    fontFamily: fontKey('Playpen Sans', 400),
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: fontKey('Playpen Sans', 700),
    marginTop: 20,
    marginBottom: 10,
  },
  faqList: { gap: 10 },
  faqCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 13,
    fontFamily: fontKey('Playpen Sans', 700),
  },
  faqChevron: { fontSize: 10 },
  faqAnswer: {
    marginTop: 8,
    fontSize: 12.5,
    lineHeight: 18,
    fontFamily: fontKey('Playpen Sans', 400),
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 13,
    fontFamily: fontKey('Playpen Sans', 400),
  },
  footerWrap: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    paddingTop: 4,
  },
  assistCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
    gap: 6,
  },
  assistTitle: {
    fontSize: 14,
    fontFamily: fontKey('Playpen Sans', 700),
  },
  assistSub: {
    fontSize: 11.5,
    fontFamily: fontKey('Playpen Sans', 400),
  },
  chatButton: {
    marginTop: 6,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatButtonLabel: {
    fontSize: 15,
    fontFamily: fontKey('Playpen Sans', 700),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 10,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: fontKey('Playpen Sans', 700),
  },
  modalBody: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: fontKey('Playpen Sans', 400),
  },
  reportInput: {
    minHeight: 80,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    textAlignVertical: 'top',
    fontSize: 13,
    fontFamily: fontKey('Playpen Sans', 400),
  },
  closeButton: {
    marginTop: 6,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeLabel: {
    fontSize: 14,
    fontFamily: fontKey('Playpen Sans', 600),
  },
});
