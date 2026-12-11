import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState, type PropsWithChildren } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { AppText, Button } from '@/ui';
import { themedStyles, useTheme } from '@/ui/ThemeProvider';
import {
  cancelClaim,
  confirmClaim,
  dismissCancellation,
  useRecipientSession,
  type Collection,
} from '@/shared/recipientSession';

const photo = require('./assets/Image4.png');
const code = require('./assets/QrCode.png');
const options = {
  pickup: { label: 'Pickup', icon: require('./assets/PickupIcon.png') },
  delivery: {
    label: 'Volunteer Delivery',
    icon: require('./assets/VolunteerDeliveryIcon.png'),
  },
};
const details = [
  [
    'Preparation time',
    'Prepared today at 1:30 PM',
    require('./assets/PreparationTimeIcon.png'),
  ],
  [
    'Location',
    'Greenwood Kitchen (1.2 km)',
    require('./assets/LocationIcon.png'),
  ],
  [
    'Good for time',
    'Until 8:00 PM today (4 hrs left)',
    require('./assets/GoodForTimeIcon.png'),
  ],
  ['Quantity', '2 servings (Vegetarian)', require('./assets/QuantityIcon.png')],
] as const;
const meal = [
  ['Food type', 'Home-cooked Vegetarian'],
  ['Food', 'Vegetable Rice & Curry Pack'],
  ['Quantity', '2 Meal Portions'],
  ['Collection location', 'Katubedda Junction, Moratuwa'],
  ['Collection time', 'Today, 6:30 PM – 7:00 PM'],
];
function Page({
  children,
  cancellation,
}: PropsWithChildren<{ cancellation?: number | null }>) {
  const s = useStyles();
  useEffect(() => {
    if (cancellation == null) return;
    const timer = setTimeout(
      () => dismissCancellation(cancellation),
      Math.max(0, cancellation + 5000 - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [cancellation]);
  return (
    <View style={s.page}>
      <ScrollView style={s.page} contentContainerStyle={s.content}>
        {children}
      </ScrollView>
      {cancellation != null && (
        <View style={s.banner} accessibilityLiveRegion="polite">
          <AppText tone="brand">Order cancelled</AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss cancellation message"
            onPress={() => dismissCancellation(cancellation)}
            style={s.back}
          >
            <AppText>×</AppText>
          </Pressable>
        </View>
      )}
    </View>
  );
}
function Detail({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: number;
}) {
  const s = useStyles(),
    { colors } = useTheme();
  return (
    <View style={s.detail}>
      {icon && (
        <Image
          source={icon}
          style={[s.icon, { tintColor: colors.primaryText }]}
        />
      )}
      <View style={{ flex: 1 }}>
        <AppText role="secondaryBody" tone="muted">
          {label}
        </AppText>
      </View>
      <View style={{ flex: 1.35, alignItems: 'flex-end' }}>
        <AppText role="secondaryBody">{value}</AppText>
      </View>
    </View>
  );
}
export function RecipientScreen() {
  const router = useRouter(),
    s = useStyles(),
    { colors } = useTheme(),
    { verified, claim, cancelledAt } = useRecipientSession();
  const photoWidth = Math.min(400, Math.max(0, useWindowDimensions().width - 40));
  const [choice, setChoice] = useState<Collection>('pickup'),
    [popup, setPopup] = useState(false);
  const selected = claim?.method ?? choice;
  return (
    <Page cancellation={cancelledAt}>
      <View style={s.between}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/home')
          }
          style={s.back}
        >
          <AppText>←</AppText>
        </Pressable>
        <View style={s.badge}>
          <AppText role="caption" tone="brand">
            {claim ? 'Claimed' : '● Available Now'}
          </AppText>
        </View>
      </View>
      <View style={s.stack}>
        <AppText role="pageHeading" tone="brand">
          Home-Cooked Vegetable Meal
        </AppText>
        <AppText role="secondaryBody" tone="muted">
          Freshly prepared • Vegetarian • Ready for pickup
        </AppText>
      </View>
      <Image
        source={photo}
        accessibilityLabel="Home-cooked vegetable rice and curry"
        resizeMode="cover"
        style={[s.photo, { width: photoWidth, height: photoWidth * 225 / 400 }]}
      />
      <View style={s.card}>
        <AppText role="subheading">Food details</AppText>
        {details.map(([label, value, icon]) => (
          <Detail key={label} {...{ label, value, icon }} />
        ))}
      </View>
      <View style={s.note}>
        <AppText role="secondaryBody" tone="muted">
          Freshly packed in clean containers. Please pick up or request
          volunteer delivery before the good-for time.
        </AppText>
      </View>
      <AppText role="subheading">Select collection option</AppText>
      <View accessibilityRole="radiogroup" style={s.row}>
        {(['pickup', 'delivery'] as const).map((method) => (
          <Pressable
            key={method}
            accessibilityRole="radio"
            accessibilityLabel={options[method].label}
            accessibilityState={{
              checked: method === selected,
              disabled: !!claim,
            }}
            aria-checked={method === selected}
            disabled={!!claim}
            onPress={() => setChoice(method)}
            style={[s.option, method === selected && s.selected]}
          >
            <Image
              source={options[method].icon}
              style={[s.icon, { tintColor: colors.primaryText }]}
            />
            <AppText role="secondaryBody">{options[method].label}</AppText>
          </Pressable>
        ))}
      </View>
      {claim ? (
        <>
          <View
            accessibilityLabel="Food claimed"
            accessibilityRole="image"
            style={s.check}
          >
            <AppText tone="inverse" role="pageHeading">
              ✓
            </AppText>
          </View>
          <Button onPress={() => router.push('/recipient/accepted')}>
            View request
          </Button>
        </>
      ) : (
        <>
          <Button disabled={!verified} onPress={() => setPopup(true)}>
            Claim Food
          </Button>
          {!verified && (
            <AppText role="secondaryBody">
              Only verified recipients can claim food. Open this meal from the
              recipient home preview.
            </AppText>
          )}
        </>
      )}
      <Modal transparent visible={popup} onRequestClose={() => setPopup(false)}>
        <View style={s.scrim}>
          <View style={s.dialog} accessibilityViewIsModal>
            <AppText role="sectionHeading">Confirm claim</AppText>
            <AppText>
              Claim 2 servings of Home-Cooked Vegetable Meal for{' '}
              {options[selected].label.toLowerCase()}?
            </AppText>
            <Button
              onPress={() => {
                confirmClaim(selected);
                setPopup(false);
              }}
            >
              Confirm claim
            </Button>
            <Button variant="softNeutral" onPress={() => setPopup(false)}>
              Cancel
            </Button>
          </View>
        </View>
      </Modal>
    </Page>
  );
}
export function AcceptedScreen() {
  const s = useStyles(),
    router = useRouter(),
    { claim } = useRecipientSession();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [now, setNow] = useState(Date.now);
  const deadline = claim?.cancelUntil;
  useEffect(() => {
    if (deadline == null) return;
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [deadline]);
  if (!claim) return <Redirect href="/recipient" />;
  const delivery = claim.method === 'delivery';
  const remaining = Math.max(0, Math.ceil((claim.cancelUntil - now) / 1000));
  const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
  return (
    <Page>
      <View style={s.center}>
        <Image source={require('./assets/HappyPuppy.png')} style={s.puppy} />
        <AppText role="pageHeading" tone="brand">
          Your request has been accepted!
        </AppText>
        <AppText>A kind heart has accepted your food request. 💚</AppText>
        <AppText role="secondaryBody" tone="muted">
          {delivery
            ? 'Your meal is on its way! A volunteer will contact you shortly with the collection details.'
            : 'Collect your meal during the pickup window below.'}
        </AppText>
      </View>
      <View style={[s.note, s.center]}>
        <AppText>Please produce this QR code when receiving the food</AppText>
        <Image
          source={code}
          accessibilityLabel="Collection QR code"
          style={s.code}
        />
        <AppText role="caption">Pickup Code · {claim.id}</AppText>
      </View>
      <AppText role="sectionHeading">Your meal details</AppText>
      <View style={s.card}>
        {meal.map(([label, value]) => (
          <Detail key={label} label={label} value={value} />
        ))}
      </View>
      {delivery && (
        <Button onPress={() => router.push('/recipient/delivery')}>
          View delivery
        </Button>
      )}
      <Button onPress={() => router.dismissTo('/home/recipient')}>
        Continue to Home
      </Button>
      <Button
        variant="ghost"
        disabled={remaining === 0}
        onPress={() => setConfirmingCancel(true)}
      >
        {remaining > 0
          ? `Cancel Request (${countdown})`
          : 'Cancellation window closed'}
      </Button>
      <Modal
        transparent
        visible={confirmingCancel}
        onRequestClose={() => setConfirmingCancel(false)}
      >
        <View style={s.scrim}>
          <View style={s.dialog} accessibilityViewIsModal>
            <AppText role="sectionHeading">Cancel this order?</AppText>
            <AppText>
              {remaining
                ? 'Confirm to cancel your food claim.'
                : 'The 3-minute cancellation window has closed.'}
            </AppText>
            <Button
              disabled={remaining === 0}
              onPress={() => {
                setConfirmingCancel(false);
                if (cancelClaim()) router.dismissTo('/recipient');
              }}
            >
              Confirm cancellation
            </Button>
            <Button
              variant="softNeutral"
              onPress={() => setConfirmingCancel(false)}
            >
              Keep order
            </Button>
          </View>
        </View>
      </Modal>
    </Page>
  );
}
export function DeliveryScreen() {
  const s = useStyles(),
    { claim } = useRecipientSession(),
    [qr, setQr] = useState(false);
  if (claim?.method !== 'delivery') return <Redirect href="/recipient" />;
  return (
    <Page>
      <View style={s.note}>
        <View style={s.between}>
          <AppText role="sectionHeading" tone="brand">
            Delivery status
          </AppText>
          <View style={s.badge}>
            <AppText role="caption">On the way</AppText>
          </View>
        </View>
        <View style={s.steps}>
          <View style={s.line} />
          {['Going to pickup', 'Picked up', 'On the way'].map((label, i) => (
            <View style={s.step} key={label}>
              <View style={s.dot}>
                <AppText tone="inverse">{i === 2 ? '●' : '✓'}</AppText>
              </View>
              <AppText role="caption">{label}</AppText>
            </View>
          ))}
        </View>
      </View>
      <Image
        source={require('./assets/Map.png')}
        accessibilityLabel="Illustrated delivery route from Colombo 7 Café to you"
        style={s.map}
      />
      <View style={[s.between, s.eta]}>
        <Image source={require('./assets/ClockIcon.png')} style={s.icon} />
        <View style={{ flex: 1 }}>
          <AppText tone="brand">Latest arrival in 10 mins</AppText>
        </View>
        <AppText role="caption">On time</AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => setQr(true)}
        style={s.openCode}
      >
        <Image source={require('./assets/QrIcon.png')} style={s.icon} />
        <AppText tone="inverse" role="button">
          Go to QR Code
        </AppText>
      </Pressable>
      <Modal
        visible={qr}
        presentationStyle="fullScreen"
        statusBarTranslucent
        onRequestClose={() => setQr(false)}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close delivery QR code"
          onPress={() => setQr(false)}
          style={s.qrOnly}
        >
          <Image
            source={code}
            accessible={false}
            resizeMode="contain"
            style={s.largeCode}
          />
        </Pressable>
      </Modal>
    </Page>
  );
}
const useStyles = themedStyles((c) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: c.surface },
    content: { padding: 20, gap: 16 },
    stack: { gap: 6 },
    between: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    back: {
      minWidth: 44,
      minHeight: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.softNeutral,
      borderWidth: 1,
      borderColor: c.cardBorder,
    },
    badge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: c.mint,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.mintBorder,
    },
    photo: {
      alignSelf: 'center',
      borderRadius: 16,
    },
    banner: {
      position: 'absolute',
      top: 8,
      left: 20,
      right: 20,
      paddingLeft: 16,
      paddingRight: 4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: c.mint,
      borderColor: c.mintBorder,
      borderWidth: 1,
      borderRadius: 14,
    },
    card: {
      borderColor: c.cardBorder,
      borderWidth: 1,
      borderRadius: 16,
      padding: 16,
      gap: 6,
    },
    detail: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: c.cardBorder,
    },
    icon: { width: 18, height: 18, resizeMode: 'contain' },
    note: {
      padding: 16,
      gap: 12,
      borderRadius: 16,
      backgroundColor: c.cream,
      borderWidth: 1,
      borderColor: c.warmBorder,
    },
    row: { flexDirection: 'row', gap: 10 },
    option: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      padding: 8,
      minHeight: 52,
      borderWidth: 1,
      borderColor: c.cardBorder,
      borderRadius: 12,
    },
    selected: { backgroundColor: c.mint, borderColor: c.vibrant },
    check: {
      backgroundColor: c.vibrant,
      minHeight: 52,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scrim: {
      flex: 1,
      backgroundColor: '#0008',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    dialog: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: c.surface,
      padding: 22,
      borderRadius: 20,
      gap: 14,
    },
    center: { alignItems: 'center', gap: 12 },
    puppy: { width: 104, height: 104 },
    code: {
      width: '80%',
      maxWidth: 280,
      aspectRatio: 1,
      resizeMode: 'contain',
      backgroundColor: 'white',
      borderRadius: 12,
    },
    map: {
      width: '100%',
      aspectRatio: 400 / 456,
      resizeMode: 'stretch',
      borderRadius: 16,
    },
    steps: { flexDirection: 'row', position: 'relative', paddingTop: 8 },
    line: {
      position: 'absolute',
      height: 3,
      top: 23,
      left: '16%',
      right: '16%',
      backgroundColor: c.vibrant,
    },
    step: { flex: 1, alignItems: 'center', gap: 8 },
    dot: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.vibrant,
    },
    eta: { backgroundColor: c.mint, padding: 14, borderRadius: 16 },
    openCode: {
      backgroundColor: c.vibrant,
      borderRadius: 12,
      minHeight: 52,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      flexDirection: 'row',
    },
    qrOnly: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'white',
      padding: 20,
    },
    largeCode: { width: '100%', height: '85%', maxWidth: 480 },
  }),
);
