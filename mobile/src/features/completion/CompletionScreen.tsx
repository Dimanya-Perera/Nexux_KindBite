import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState, type PropsWithChildren } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BackdropScrollView } from '@/ui/ScreenBackdrop';
import { AppText, Button } from '@/ui';
import { getPreviewMeal, formatMealQuantity } from '@/shared/previewMeals';
import { themedStyles, useTheme } from '@/ui/ThemeProvider';
import { fontKey } from '@/ui/theme';
import { missions, missionRunKey } from '../volunteer/missions';
import { isRole, type Role } from '@/shared/roles';

import { sendOrderGift, useRecipientSession, type Claim } from '@/shared/recipientSession';
import { creditHandoverReward, giftAmounts, handoverReward, useWallet, type GiftRole } from '@/shared/wallet';

const heroes = {
  recipient: require('./assets/HappyPuppyWithHeart.png'),
  volunteer: require('./assets/BunnyOriginalArtwork.png'),
  donor: require('./assets/PenguOriginalArtwork.png'),
};
const avatar = require('./assets/RecipientAvatar.png');
const choices = [
  'Thank you so much! 💚',
  'You made my day!',
  'Grateful for your kindness',
  'Custom message',
];
type Feedback = {
  message?: string;
  stars?: number;
  second?: number;
  note?: string;
  review?: string;
  demoGifts?: Partial<Record<GiftRole, number>>;
};
const feedbackKey = (order: string, role: Role, demo: boolean) =>
  'kindbite.completion.' + (demo ? 'demo.' : '') + order + '.' + role;

function Panel({
  children,
  warm = false,
}: PropsWithChildren<{ warm?: boolean }>) {
  const s = useStyles();
  return <View style={[s.card, warm && s.warm]}>{children}</View>;
}
function Coins({ title, description }: { title: string; description: string }) {
  const s = useStyles();
  return (
    <View style={s.coins}>
      <Image source={require('./assets/GoldCoinImage.png')} style={s.coin} />
      <View style={s.flex}>
        <Text style={s.coinAmount}>{title}</Text>
        <AppText role="caption" tone="muted">{description}</AppText>
      </View>
    </View>
  );
}

function ReceiptHeading({ children }: { children: string }) {
  const s = useStyles();
  return <Text accessibilityRole="header" style={s.sectionTitle}>{children}</Text>;
}
function Stars({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  disabled: boolean;
}) {
  const s = useStyles();
  return (
    <View style={s.stack}>
      <Text style={s.ratingLabel}>{label}</Text>
      <View style={s.starRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={label + ' ' + n + ' stars'}
            accessibilityState={{ selected: value === n, disabled }}
            disabled={disabled}
            onPress={() => onChange(n)}
            style={s.starTarget}
          >
            <Image
              style={s.star}
              source={
                n <= value
                  ? require('./assets/Star1.png')
                  : require('./assets/Star5.png')
              }
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function CompletionScreen() {
  const { role, order, donation, name, quantity, type, demo } = useLocalSearchParams<{
    role?: string;
    order?: string;
    donation?: string;
    name?: string;
    quantity?: string;
    type?: string;
    demo?: string;
  }>();
  const { claim, ready, error, role: activeRole } = useRecipientSession();
  if (role === 'donor' && donation === 'confirmed' && name && quantity) {
    return (
      <DonationSuccess
        name={Array.isArray(name) ? name[0] : name}
        quantity={Array.isArray(quantity) ? quantity[0] : quantity}
        type={Array.isArray(type) ? type[0] : type}
      />
    );
  }
  if (role === 'volunteer' && order && missions.some(mission => mission.id === order))
    return <MissionReceipt key={order} order={order} />;
  if (!ready) return <AppText>{error || 'Loading order…'}</AppText>;
  if (demo === 'delivery') {
    if (!isRole(role) || activeRole !== 'recipient' || claim?.method !== 'delivery' || claim.id !== order)
      return <Redirect href="/home" />;
    return <Receipt key={claim.id + role + '-demo'} role={role} order={claim.id} delivery demoClaim={claim} />;
  }
  if (
    !isRole(role) ||
    !claim ||
    order !== claim.id ||
    claim.status !== 'delivered' ||
    (role === 'volunteer' && claim.method !== 'delivery')
  )
    return <Redirect href="/home" />;
  return <Receipt key={claim.id + role} role={role} order={claim.id} rewardEligible delivery={claim.method === 'delivery'} />;
}

function DonationSuccess({
  name,
  quantity,
  type,
}: {
  name?: string;
  quantity?: string;
  type?: string;
}) {
  const router = useRouter();
  const s = useStyles();

  return (
    <BackdropScrollView style={s.page} contentContainerStyle={s.donationContent}>
      <View style={s.donationHero}>
        <View style={s.donationConfetti} accessible={false}>
          <View style={[s.confettiDot, s.confettiOne]} />
          <View style={[s.confettiDot, s.confettiTwo]} />
          <View style={[s.confettiDot, s.confettiThree]} />
          <View style={[s.confettiDot, s.confettiFour]} />
          <View style={[s.confettiDot, s.confettiFive]} />
        </View>
        <View style={s.donationPetFrame}>
          <Image
            source={heroes.donor}
            resizeMode="contain"
            style={s.donationPet}
            accessibilityLabel="Happy penguin"
          />
        </View>
      </View>

      <AppText role="pageHeading" tone="brand">
        Congratulations!
      </AppText>
      <AppText role="secondaryBody" tone="muted">
        Your donation has made a difference. Thank you for sharing kindness!
      </AppText>

      <View style={s.donationSummary}>
        <View style={s.donationSummaryHeader}>
          <AppText role="subheading">Donation summary</AppText>
          <View style={s.confirmedBadge}>
            <AppText role="caption" tone="brand">Successfully Confirmed</AppText>
          </View>
        </View>
        <View style={s.donationSummaryRow}>
          <View style={s.flex}>
            <AppText role="secondaryBody" tone="brand">{name}</AppText>
            <AppText role="caption" tone="muted">{type === 'prepared' ? 'Prepared Food' : 'Packaged Food'}</AppText>
          </View>
          <View style={s.donationQuantity}>
            <AppText role="caption" tone="muted">Quantity donated</AppText>
            <AppText role="secondaryBody" tone="brand">{quantity}</AppText>
          </View>
        </View>
      </View>

      <AppText tone="muted">Order rewards are available after the handover is confirmed.</AppText>
      <Button onPress={() => router.replace('/food-map')}>Back to Map</Button>
      <Button variant="outlined" onPress={() => router.replace('/surplus/history')}>View Donation History</Button>
    </BackdropScrollView>
  );
}

function MissionReceipt({ order }: { order: string }) {
  const [confirmed, setConfirmed] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(missionRunKey(order)).then(raw => {
      const run = JSON.parse(raw ?? 'null');
      if (active) setConfirmed(run?.handover === 'delivery' && run.verified === 'delivery');
    }).catch(() => { if (active) setConfirmed(false); });
    return () => { active = false; };
  }, [order]);
  if (confirmed === null) return null;
  if (!confirmed) return <Redirect href="/home/volunteer" />;
  return <Receipt role="volunteer" order={order} delivery />;
}
function GiftPanel({ order, delivery, demo }: {
  order: string;
  delivery: boolean;
  demo?: {
    ready: boolean;
    gifts?: Feedback['demoGifts'];
    send: (to: GiftRole, coins: number) => Promise<void>;
  };
}) {
  const wallet = useWallet();
  const [to, setTo] = useState<GiftRole>('donor');
  const [coins, setCoins] = useState<number>(giftAmounts[0]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const gifts = demo
    ? Object.entries(demo.gifts ?? {}).map(([to, coins]) => ({ to, coins }))
    : wallet.coinGifts?.filter((gift) => gift.orderId === order) ?? [];
  const sent = gifts.some((gift) => gift.to === to);
  const ready = demo?.ready ?? wallet.ready;
  const giftError = error || (!demo && wallet.error);
  return (
    <Panel>
      <AppText role="sectionHeading">Send a coin gift</AppText>
      <AppText tone="muted">
        {demo ? 'Choose a practice gift for this delivery.' : wallet.ready
          ? wallet.coins.toLocaleString() + ' Kindness Coins available' : 'Loading coin balance…'}
      </AppText>
      {gifts.map((gift) => (
        <AppText key={gift.to} accessibilityLiveRegion="polite">
          {demo ? 'Preview gift' : 'Sent'} {gift.coins} coins to the {gift.to}.
        </AppText>
      ))}
      {delivery && (['donor', 'volunteer'] as const).map((role) => (
        <Button
          key={role}
          variant={to === role ? 'mintToggle' : 'outlined'}
          disabled={sending}
          onPress={() => { setTo(role); setError(''); }}
        >
          {role === 'donor' ? 'Gift to donor' : 'Gift to volunteer'}
        </Button>
      ))}
      {!sent && giftAmounts.map((amount) => (
        <Button key={amount} variant={coins === amount ? 'mintToggle' : 'outlined'}
          disabled={sending} onPress={() => { setCoins(amount); setError(''); }}>
          {amount + ' coins'}
        </Button>
      ))}
      {!sent && (
        <Button
          disabled={!ready || sending}
          onPress={async () => {
            setSending(true);
            setError('');
            try {
              if (demo) await demo.send(to, coins);
              else await sendOrderGift(order, to, coins);
            } catch (cause) {
              setError(cause instanceof Error ? cause.message : 'Could not send the coin gift.');
            } finally {
              setSending(false);
            }
          }}
        >{(demo ? 'Preview sending ' : 'Send ') + coins + ' coins to the ' + to}</Button>
      )}
      {giftError ? <AppText tone="danger" accessibilityLiveRegion="polite">{giftError}</AppText> : null}
    </Panel>
  );
}

function Receipt({ role, order, rewardEligible = false, delivery = false, demoClaim }: {
  role: Role; order: string; rewardEligible?: boolean; delivery?: boolean; demoClaim?: Claim;
}) {
  const router = useRouter(),
    s = useStyles(),
    { colors } = useTheme(),
    recipient = role === 'recipient';
  const demo = !!demoClaim;
  const demoMeal = demoClaim && getPreviewMeal(demoClaim.mealId);
  const thankYouAudience = delivery ? 'your donor and volunteer' : 'your donor';
  const donorRatingLabel = delivery ? 'Rate the volunteer' : 'Rate the pickup';
  const { coinGifts } = useWallet();
  const [credited, setCredited] = useState(false);
  const [rewardError, setRewardError] = useState(false);
  const [rewardAttempt, setRewardAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    if (!rewardEligible) return;
    creditHandoverReward(order)
      .then(() => {
        if (active) setCredited(true);
      })
      .catch(() => {
        if (active) setRewardError(true);
      });
    return () => {
      active = false;
    };
  }, [order, rewardAttempt, rewardEligible]);
  const [ready, setReady] = useState(false),
    [privateRecipient, setPrivateRecipient] = useState(true),
    [saved, setSaved] = useState<Feedback>({}),
    [fromRecipient, setFromRecipient] = useState<Feedback>({});
  const receivedCoins = demo && !recipient
    ? fromRecipient.demoGifts?.[role]
    : coinGifts?.find((gift) => gift.orderId === order && gift.to === role)?.coins;
  const [choice, setChoice] = useState(choices[0]),
    [custom, setCustom] = useState(''),
    [note, setNote] = useState(''),
    [stars, setStars] = useState(4),
    [second, setSecond] = useState(0);
  const [ratingEdited, setRatingEdited] = useState(false);
  const [saving, setSaving] = useState(false),
    [error, setError] = useState(''),
    [reviewOpen, setReviewOpen] = useState(false),
    [review, setReview] = useState('');
  useEffect(() => {
    let active = true;
    AsyncStorage.multiGet([
      feedbackKey(order, role, demo),
      'kindbite.profile.v1',
      ...(recipient ? [] : [feedbackKey(order, 'recipient', demo)]),
    ])
      .then((rows) => {
        if (!active) return;
        const feedback: Feedback = JSON.parse(rows[0][1] ?? '{}');
        setSaved(feedback);
        setStars(feedback.stars ?? 4);
        setSecond(feedback.second ?? 0);
        setNote(feedback.note ?? '');
        setReview(feedback.review ?? '');
        setPrivateRecipient(!!JSON.parse(rows[1][1] ?? '{}').private);
        setFromRecipient(recipient ? feedback : JSON.parse(rows[2][1] ?? '{}'));
        setReady(true);
      })
      .catch(() => {
        if (active) setError('Could not load this receipt.');
      });
    return () => {
      active = false;
    };
  }, [order, role, recipient, demo]);
  const home = () =>
    router.dismissTo({ pathname: '/home/[role]', params: { role: demo ? 'recipient' : role } });
  async function save(change: Feedback) {
    if (!ready || saving) return;
    setSaving(true);
    setError('');
    try {
      const next = { ...saved, ...change };
      await AsyncStorage.setItem(
        feedbackKey(order, role, demo),
        JSON.stringify(next),
      );
      setSaved(next);
      if (change.review) setReviewOpen(false);
    } catch {
      setError('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }
  const message = choice === choices[3] ? custom.trim() : choice;
  const input = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    disabled = false,
    kind: 'custom' | 'note' | 'feedback' = 'feedback',
  ) => (
    <TextInput
      multiline
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={colors.placeholder}
      value={value}
      onChangeText={onChange}
      editable={!disabled}
      style={[s.input, kind === 'custom' && s.customInput, kind === 'note' && s.noteInput]}
    />
  );
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <View style={s.between}>
        <View style={s.status}>
          <Image
            source={require('./assets/CompletedIcon.png')}
            style={s.small}
          />
          <Text style={s.statusLabel}>Order Completed</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip"
          onPress={home}
          style={s.skip}
        >
          <Text style={s.skipLabel}>Skip &gt;&gt;</Text>
        </Pressable>
      </View>
      <View style={s.hero}>
        <View style={s.heroRow}>
          {recipient ? (
            <Image source={heroes.recipient} resizeMode="contain" style={s.puppy} />
          ) : (
            <>
              <View style={s.petCircle}>
                <Image source={heroes[role]} resizeMode="contain" style={s.petArtwork} />
              </View>
              {!privateRecipient && (
                <View style={s.avatar}><Image source={avatar} style={s.heroAvatarArt} /></View>
              )}
            </>
          )}
        </View>
        <Text accessibilityRole="header" style={s.heroTitle}>Your meal has arrived!</Text>
        <Text style={s.heroSubtitle}>Delivered safely, shared with kindness. 💚</Text>
        <Text style={s.heroDescription}>
          We hope you enjoy your meal. Someone made this possible through a little act of kindness.
        </Text>
      </View>
      <Panel warm>
        <Text style={s.rewardHeading}>Your kindness rewards</Text>
        {rewardEligible || demo ? (
          <Coins
            title={credited || demo ? '+' + handoverReward + ' coins' : 'Reward pending'}
            description={demo ? 'Reward preview for a confirmed handover.' : credited
              ? 'Coins earned for completing your food request.' : 'The wallet reward is being processed.'}
          />
        ) : (
          <AppText role="secondaryBody">This practice mission is complete.</AppText>
        )}
        {rewardError && (
          <Button
            variant="outlined"
            onPress={() => {
              setRewardError(false);
              setRewardAttempt((n) => n + 1);
            }}
          >
            Retry wallet reward
          </Button>
        )}
      </Panel>
      {recipient ? (
        <Panel>
          <View style={s.stack}>
            <ReceiptHeading>Send a little appreciation</ReceiptHeading>
            <AppText role="secondaryBody" tone="muted">
              {delivery ? 'Thank the people who helped make this delivery possible.' : 'Thank your donor for sharing this meal.'}
            </AppText>
          </View>
          <View style={s.mint}>
            <AppText role="subheading" tone="brand">
              Send a thank-you
            </AppText>
            <AppText role="caption" tone="muted">
              Choose a message or send a kind note to {thankYouAudience}.
            </AppText>
            {saved.message ? (
              <AppText>{saved.message}</AppText>
            ) : (
              <>
                <View style={s.wrap}>
                  {choices.map((v) => (
                    <Pressable
                      key={v}
                      accessibilityRole="button"
                      accessibilityState={{ selected: v === choice }}
                      onPress={() => setChoice(v)}
                      style={[s.chip, v === choices[3] && s.customChip, v === choice && s.selected]}
                    >
                      {v === choices[3] && <Text style={[s.chipLabel, v === choice ? s.selectedLabel : s.customLabel]}>✎</Text>}
                      <Text style={[s.chipLabel, v === choices[3] && s.customLabel, v === choice && s.selectedLabel]}>
                        {v}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {input('Write your custom thank-you message…', custom, (value) => {
                  setCustom(value);
                  setChoice(choices[3]);
                }, saving, 'custom')}
              </>
            )}
            <Button
              variant="forest"
              leadingIcon={require('./assets/SendIcon.png')}
              disabled={!ready || saving || !!saved.message || !message}
              onPress={() => save({ message })}
            >
              {saved.message ? 'Thank-you sent' : 'Send Thank-You'}
            </Button>
          </View>
          <Stars
            label="How was your experience?"
            value={stars}
            onChange={(value) => { setStars(value); setRatingEdited(true); }}
            disabled={!!saved.stars}
          />
          {input(
            'Write a kind note for ' + thankYouAudience + '…',
            note,
            setNote,
            !!saved.stars,
            'note',
          )}
          {(ratingEdited || note.trim() || saved.stars) ? (
            <Button
              disabled={!ready || saving || !!saved.stars}
              onPress={() => save({ stars, note })}
            >
              {saved.stars ? 'Rating submitted' : 'Submit Rating'}
            </Button>
          ) : null}
        </Panel>
      ) : (
        <>
          <Panel>
            <View style={s.stack}>
              <ReceiptHeading>They appreciate you!</ReceiptHeading>
              <AppText role="secondaryBody" tone="muted">
                {fromRecipient.message && receivedCoins
                  ? 'The recipient sent a thank-you note and reward for '
                  : 'Thank-you messages from the recipient for '}
                {role === 'donor' ? 'your generous donation.' : 'delivering their meal.'}
              </AppText>
            </View>
            <View style={s.mint}>
              <View style={s.row}>
                {!privateRecipient && (
                  <Image source={avatar} style={s.smallAvatar} />
                )}
                <View style={s.flex}>
                  <Text style={s.messageTitle}>Message from your recipient</Text>
                  <AppText role="caption" tone="muted">Delivered safely{demo ? ' • Preview' : ''}</AppText>
                </View>
              </View>
              <View style={s.quote}>
                <Text style={s.quoteText}>
                  {fromRecipient.message ? `"${fromRecipient.message}"` : 'No thank-you message yet.'}
                </Text>
              </View>
              {!!fromRecipient.note && <AppText>{fromRecipient.note}</AppText>}
              {!!receivedCoins && (
                <Coins title={'+' + receivedCoins + ' bonus coins'} description={demo ? 'They sent you this preview reward' : 'They sent you this reward'} />
              )}
              {role === 'donor' &&
                !privateRecipient &&
                fromRecipient.review && (
                  <View style={s.reviewFlag}>
                    <Image source={require('./assets/Star1.png')} style={s.reviewStar} />
                    <View style={s.flex}>
                      <Text style={s.reviewFlagTitle}>They added a review for your donation!</Text>
                    </View>
                  </View>
                )}
            </View>
          </Panel>
          <Panel>
            <View style={s.stack}>
              <ReceiptHeading>How was your experience?</ReceiptHeading>
              <AppText role="secondaryBody" tone="muted">
                {role === 'donor'
                  ? delivery ? 'Rate the volunteer who completed this delivery.' : 'Rate how the pickup went.'
                  : 'Rate your experience with the donor and recipient.'}
              </AppText>
            </View>
            <View style={s.rating}>
              <Stars
                label={
                  role === 'donor' ? donorRatingLabel : 'Rate the donor'
                }
                value={stars}
                onChange={setStars}
                disabled={!!saved.stars}
              />
            </View>
            {role === 'volunteer' && (
              <View style={s.rating}>
                <Stars
                  label="Rate the recipient (Optional)"
                  value={second}
                  onChange={setSecond}
                  disabled={!!saved.stars}
                />
              </View>
            )}
            {input(
              'Add an optional feedback note…',
              note,
              setNote,
              !!saved.stars,
            )}
            <Button
              disabled={!ready || saving || !!saved.stars}
              onPress={() => save({ stars, second, note })}
            >
              {saved.stars ? 'Rating submitted' : 'Submit Rating'}
            </Button>
          </Panel>
        </>
      )}
      {recipient && ready && !privateRecipient && (
        <Panel warm>
          <Text style={s.reviewText}>
            Appreciate the donation? Return a favour by sharing the good for everyone to see in a review.
          </Text>
          <Button leadingIcon={require('./assets/ReviewIcon.png')} onPress={() => setReviewOpen(true)}>
            {saved.review ? 'View review' : 'Review'}
          </Button>
        </Panel>
      )}
      {recipient && (rewardEligible || demo) && (
        <GiftPanel
          order={order}
          delivery={delivery}
          demo={demo ? {
            ready: ready && !saving,
            gifts: saved.demoGifts,
            send: (to, coins) => save({ demoGifts: { ...saved.demoGifts, [to]: coins } }),
          } : undefined}
        />
      )}
      {demo && (
        <Panel>
          <ReceiptHeading>Preview order receipts</ReceiptHeading>
          {demoMeal && demoClaim && (
            <AppText role="secondaryBody" tone="muted">
              {demoMeal.name} · {formatMealQuantity(demoMeal, demoClaim.quantity)}
            </AppText>
          )}
          {(['recipient', 'donor', 'volunteer'] as const).filter(previewRole => previewRole !== role).map(previewRole => (
            <Button
              key={previewRole}
              variant="outlined"
              disabled={saving}
              onPress={() => router.replace({
                pathname: '/completion',
                params: { role: previewRole, order, demo: 'delivery' },
              })}
            >
              {'View ' + previewRole + ' receipt'}
            </Button>
          ))}
          <Button variant="ghost" onPress={() => router.dismissTo('/recipient/delivery')}>Back to delivery status</Button>
        </Panel>
      )}
      {!!error && <AppText tone="danger">{error}</AppText>}
      <Modal
        visible={reviewOpen}
        transparent
        onRequestClose={() => setReviewOpen(false)}
      >
        <View style={s.scrim}>
          <View style={s.dialog}>
            <AppText role="sectionHeading">Shop review</AppText>
            {input('Write your review', review, setReview)}
            <Button
              disabled={!review.trim() || saving}
              onPress={() => save({ review: review.trim() })}
            >
              Save review
            </Button>
            <Button variant="ghost" onPress={() => setReviewOpen(false)}>
              Close
            </Button>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
const useStyles = themedStyles(
  (c) =>
    ({
      page: { flex: 1, backgroundColor: c.surface },
      content: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 20 },
      donationContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 24, gap: 16 },
      donationHero: {
        height: 210, alignItems: 'center', justifyContent: 'center', position: 'relative',
      },
      donationPetFrame: {
        width: 180, height: 180, borderRadius: 90, backgroundColor: c.softNeutral,
        alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
      },
      donationPet: { width: 170, height: 170 },
      donationConfetti: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
      confettiDot: { position: 'absolute', width: 8, height: 20, borderRadius: 4 },
      confettiOne: { left: 26, top: 62, backgroundColor: '#F59E0B', transform: [{ rotate: '-35deg' }] },
      confettiTwo: { left: 54, top: 112, backgroundColor: '#728C14', transform: [{ rotate: '30deg' }] },
      confettiThree: { right: 58, top: 52, backgroundColor: '#F59E0B', transform: [{ rotate: '35deg' }] },
      confettiFour: { right: 26, top: 112, backgroundColor: '#F59E0B', transform: [{ rotate: '-25deg' }] },
      confettiFive: { left: 92, top: 20, backgroundColor: '#16A34A', transform: [{ rotate: '45deg' }] },
      donationSummary: {
        borderWidth: 1, borderColor: c.cardBorder, borderRadius: 16,
        backgroundColor: c.mint, padding: 16, gap: 12,
      },
      donationSummaryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
      confirmedBadge: {
        backgroundColor: c.petSage, borderRadius: 100,
        paddingHorizontal: 8, paddingVertical: 6,
      },
      donationSummaryRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
      donationQuantity: { alignItems: 'flex-end' },
      between: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      },
      row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
      flex: { flex: 1 },
      status: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: c.mintBorder,
        backgroundColor: c.mint,
        borderRadius: 20,
        paddingHorizontal: 10,
        minHeight: 30,
      },
      small: { width: 14, height: 14 },
      statusLabel: { color: c.primaryText, fontFamily: fontKey('Playpen Sans', 600), fontSize: 12 },
      skip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 },
      skipLabel: { color: c.mutedOlive, fontFamily: fontKey('Playpen Sans', 600), fontSize: 14 },
      hero: { alignItems: 'center', gap: 5 },
      heroRow: { flexDirection: 'row', alignItems: 'center', marginTop: -4, marginBottom: 12 },
      puppy: { width: 260, height: 184 },
      petCircle: {
        width: 172,
        height: 172,
        borderRadius: 86,
        backgroundColor: c.surface === c.white ? '#E0E0E0' : c.navSurface,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      },
      petArtwork: { width: 288, height: 160 },
      avatar: {
        width: 102,
        height: 102,
        borderWidth: 3,
        borderColor: c.surface,
        borderRadius: 51,
        marginLeft: -26,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        boxShadow: '0px 3px 6px #00000029',
      },
      heroAvatarArt: { width: 110, height: 110 },
      smallAvatar: { width: 40, height: 40, borderRadius: 20 },
      heroTitle: { color: c.primaryText, fontFamily: fontKey('Playpen Sans', 700), fontSize: 28, lineHeight: 38, textAlign: 'center' },
      heroSubtitle: { color: c.tealInk, fontFamily: fontKey('Playpen Sans', 600), fontSize: 16, lineHeight: 22, textAlign: 'center' },
      heroDescription: { color: c.mutedOlive, fontFamily: fontKey('Playpen Sans', 400), fontSize: 14, lineHeight: 20, textAlign: 'center' },
      sectionTitle: { color: c.surface === c.white ? c.charcoal : c.tealInk, fontFamily: fontKey('Playpen Sans', 600), fontSize: 22, lineHeight: 30 },
      rewardHeading: { color: c.primaryText, fontFamily: fontKey('Playpen Sans', 600), fontSize: 18, lineHeight: 24 },
      card: {
        padding: 16,
        gap: 14,
        borderColor: c.cardBorder,
        borderWidth: 1,
        borderRadius: 16,
        backgroundColor: c.surface,
      },
      warm: { backgroundColor: c.cream, borderColor: c.warmBorder },
      coins: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 16,
        paddingVertical: 10,
        minHeight: 68,
        backgroundColor: c.surface === c.white ? c.coinPill : c.petSage,
        borderRadius: 12,
      },
      coin: { width: 34, height: 34 },
      coinAmount: { color: c.primaryText, fontFamily: fontKey('Playpen Sans', 700), fontSize: 22, lineHeight: 27 },
      stack: { gap: 4 },
      ratingLabel: { color: c.tealInk, fontFamily: fontKey('Playpen Sans', 600), fontSize: 16, lineHeight: 22 },
      starRow: { flexDirection: 'row' },
      starTarget: { width: 36, minHeight: 34, justifyContent: 'center' },
      star: { width: 28, height: 28 },
      mint: {
        backgroundColor: c.mint,
        borderColor: c.mintBorder,
        borderWidth: 1,
        borderRadius: 14,
        padding: 12,
        gap: 10,
      },
      wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
      chip: {
        justifyContent: 'center',
        paddingHorizontal: 10,
        minHeight: 29,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderColor: c.mintBorder,
        borderWidth: 1,
        borderRadius: 9,
        backgroundColor: c.surface,
      },
      selected: { backgroundColor: c.vibrant, borderColor: c.vibrant },
      chipLabel: { color: c.tealInk, fontFamily: fontKey('Playpen Sans', 500), fontSize: 12, lineHeight: 16 },
      selectedLabel: { color: c.white },
      customChip: { backgroundColor: c.cream, borderColor: c.primaryText },
      customLabel: { color: c.primaryText, fontFamily: fontKey('Playpen Sans', 600) },
      quote: { padding: 12, borderRadius: 12, borderWidth: 1, borderColor: c.mintBorder, backgroundColor: c.surface },
      quoteText: { color: c.tealInk, fontFamily: fontKey('Playpen Sans', 500), fontSize: 14, lineHeight: 21 },
      messageTitle: { color: c.primaryText, fontFamily: fontKey('Playpen Sans', 600), fontSize: 14, lineHeight: 20 },
      reviewFlag: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, backgroundColor: c.cream },
      reviewStar: { width: 20, height: 20 },
      reviewFlagTitle: { color: c.primaryText, fontFamily: fontKey('Playpen Sans', 600), fontSize: 13, lineHeight: 19 },
      reviewText: { color: c.tealInk, fontFamily: fontKey('Playpen Sans', 500), fontSize: 14, lineHeight: 20, textAlign: 'center' },
      rating: {
        backgroundColor: c.softNeutral,
        borderColor: c.cardBorder,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
      },
      input: {
        backgroundColor: c.softNeutral,
        borderColor: c.cardBorder,
        borderWidth: 1,
        borderRadius: 12,
        color: c.tealInk,
        fontFamily: fontKey('Playpen Sans', 400),
        fontSize: 14,
        minHeight: 60,
        padding: 12,
        textAlignVertical: 'top',
      },
      customInput: { backgroundColor: c.surface, borderColor: c.mintBorder, minHeight: 72 },
      noteInput: { minHeight: 92, borderColor: c.warmBorder },
      scrim: {
        flex: 1,
        backgroundColor: '#0008',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      },
      dialog: {
        width: '100%',
        maxWidth: 400,
        padding: 20,
        gap: 12,
        borderRadius: 16,
        backgroundColor: c.surface,
      },
    }) as const,
);
