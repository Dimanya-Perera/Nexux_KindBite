import { BackButton } from '@/ui/BackButton';
import { ScreenBackdrop } from '@/ui/ScreenBackdrop';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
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
import { HandoverQr } from '@/ui/HandoverQr';
import { AppText, Button } from '@/ui';
import { themedStyles, useTheme } from '@/ui/ThemeProvider';
import {
  cancelClaim,
  confirmClaim,
  dismissCancellation,
  handoverCode,
  useRecipientSession,
  type Collection,
} from '@/shared/recipientSession';

import { getPreviewMeal } from '@/shared/previewMeals';

const photo = require('./assets/Image4.png');
const options = {
  pickup: { label: 'Pickup', icon: require('./assets/PickupIcon.png') },
  delivery: {
    label: 'Volunteer Delivery',
    icon: require('./assets/VolunteerDeliveryIcon.png'),
  },
};
function orderDetails(id?: string) {
  const meal = getPreviewMeal(id);
  return [
    ['Food type', meal.foodType],
    ['Food', meal.name],
    ['Quantity', meal.quantity],
    ['Collection location', meal.donor],
    ['Collection time', 'Before ' + meal.collectBy + ' today'],
  ];
}

function deliveryStatus(status: 'claimed' | 'accepted' | 'picked-up') {
  if (status === 'claimed') return 'Waiting for volunteer acceptance';
  if (status === 'accepted') return 'Volunteer accepted';
  return 'On the way';
}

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
      <ScreenBackdrop />
      <ScrollView contentContainerStyle={s.content}>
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
    { verified, claim, cancelledAt, ready, error } = useRecipientSession();
  const { meal: mealId } = useLocalSearchParams<{ meal?: string }>();
  const meal = getPreviewMeal(mealId ?? claim?.mealId);
  const current = claim && getPreviewMeal(claim.mealId).id === meal.id ? claim : null;
  const vegetable = meal.id === 'vegetable-meal';
  const details = [
    ['Preparation time', 'Prepared today at ' + meal.prepared, require('./assets/PreparationTimeIcon.png')],
    ['Location', meal.donor + ' (' + meal.distance + ')', require('./assets/LocationIcon.png')],
    ['Good for time', 'Until ' + meal.collectBy + ' today (' + meal.hours + ' hrs left)', require('./assets/GoodForTimeIcon.png')],
    ['Quantity', meal.quantity, require('./assets/QuantityIcon.png')],
  ] as const;
  const photoWidth = Math.min(
    400,
    Math.max(0, useWindowDimensions().width - 40),
  );
  const [choice, setChoice] = useState<Collection>('pickup'),
    [popup, setPopup] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [claiming, setClaiming] = useState(false);
  const selected = current?.method ?? choice;
  return (
    <Page cancellation={cancelledAt}>
      <View style={s.between}>
        <BackButton
          label="Back to home"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/home')
          }
        />
        <View style={s.badge}>
          <AppText role="caption" tone="brand">
            {current ? 'Claimed' : '● Available Now'}
          </AppText>
        </View>
      </View>
      <View style={s.stack}>
        <AppText role="pageHeading" tone="brand">
          {meal.name}
        </AppText>
        <AppText role="secondaryBody" tone="muted">
          {vegetable ? 'Freshly prepared • Vegetarian • Ready for pickup' : 'Freshly prepared • Ready for pickup'}
        </AppText>
      </View>
      <Image
        source={vegetable ? photo : meal.image}
        accessibilityLabel={meal.name}
        resizeMode="cover"
        style={[
          s.photo,
          !vegetable && { transform: [] },
          { width: photoWidth, height: (photoWidth * 225) / 400 },
        ]}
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
      {current ? (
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
          <Button
            onPress={() =>
              router.push(
                current.status === 'delivered'
                  ? {
                      pathname: '/completion',
                      params: { role: 'recipient', order: current.id },
                    }
                  : '/recipient/accepted',
              )
            }
          >
            {current.status === 'delivered'
              ? 'View completed order'
              : 'View request'}
          </Button>
        </>
      ) : (
        <>
          <Button disabled={!verified || !ready || !!claim} onPress={() => setPopup(true)}>
            Claim Food
          </Button>
          {claim && <AppText role="secondaryBody">You already have an order in this preview.</AppText>}
          {error ? <AppText tone="danger">{error}</AppText> : null}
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
              Claim {meal.quantity} of {meal.name} for{' '}
              {options[selected].label.toLowerCase()}?
            </AppText>
            {claimError ? <AppText tone="danger">{claimError}</AppText> : null}
            <Button
              disabled={claiming}
              onPress={async () => {
                setClaiming(true);
                setClaimError('');
                try {
                  await confirmClaim(selected, meal.id);
                  setPopup(false);
                } catch (cause) {
                  setClaimError(
                    cause instanceof Error
                      ? cause.message
                      : 'Could not claim the meal.',
                  );
                } finally {
                  setClaiming(false);
                }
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
    { claim, ready, error } = useRecipientSession();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [now, setNow] = useState(Date.now);
  const deadline = claim?.cancelUntil;
  useEffect(() => {
    if (deadline == null) return;
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [deadline]);
  if (!ready)
    return (
      <Page>
        <AppText>{error || 'Loading order…'}</AppText>
      </Page>
    );
  if (!claim) return <Redirect href="/recipient" />;
  if (claim.status === 'delivered')
    return (
      <Redirect
        href={{
          pathname: '/completion',
          params: { role: 'recipient', order: claim.id },
        }}
      />
    );
  const delivery = claim.method === 'delivery';
  const remaining =
    claim.status === 'claimed' || claim.status === 'accepted'
      ? Math.max(0, Math.ceil((claim.cancelUntil - now) / 1000))
      : 0;
  const token = handoverCode(claim, delivery ? 'delivery' : 'pickup');
  const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
  return (
    <Page>
      <View style={s.center}>
        <Image source={require('./assets/HappyPuppy.png')} style={s.puppy} />
        <AppText role="pageHeading" tone="brand">
          {delivery && claim.status === 'claimed' ? 'Delivery requested' : 'Your meal is reserved!'}
        </AppText>
        <AppText>{delivery && claim.status === 'claimed'
          ? 'Your meal claim is confirmed. A volunteer can now accept your delivery.'
          : 'Your food claim is confirmed. 💚'}</AppText>
        <AppText role="secondaryBody" tone="muted">
          {delivery
            ? deliveryStatus(claim.status)
            : 'Collect your meal during the pickup window below.'}
        </AppText>
      </View>
      <View style={[s.note, s.center]}>
        <AppText>Please produce this QR code when receiving the food</AppText>
        <HandoverQr code={token} />
        <AppText role="caption">
          {delivery ? 'Delivery' : 'Pickup'} code · {claim.id}
        </AppText>
        <AppText selectable role="caption">
          {token}
        </AppText>
      </View>
      <AppText role="sectionHeading">Your meal details</AppText>
      <View style={s.card}>
        {orderDetails(claim.mealId).map(([label, value]) => (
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
            {cancelError ? (
              <AppText tone="danger">{cancelError}</AppText>
            ) : null}
            <AppText>
              {remaining
                ? 'Confirm to cancel your food claim.'
                : 'The 3-minute cancellation window has closed.'}
            </AppText>
            <Button
              disabled={remaining === 0 || cancelling}
              onPress={async () => {
                setCancelling(true);
                setCancelError('');
                try {
                  await cancelClaim();
                  setConfirmingCancel(false);
                } catch (cause) {
                  setCancelError(
                    cause instanceof Error
                      ? cause.message
                      : 'Could not cancel the order.',
                  );
                } finally {
                  setCancelling(false);
                }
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
    { claim, ready, error } = useRecipientSession(),
    [qr, setQr] = useState(false);
  const [now, setNow] = useState(Date.now);
  const etaAt = claim?.etaAt;
  useEffect(() => {
    if (etaAt === undefined) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, [etaAt]);
  if (!ready)
    return (
      <Page>
        <AppText>{error || 'Loading order…'}</AppText>
      </Page>
    );
  if (claim?.status === 'delivered')
    return (
      <Redirect
        href={{
          pathname: '/completion',
          params: { role: 'recipient', order: claim.id },
        }}
      />
    );
  if (claim?.method !== 'delivery') return <Redirect href="/recipient" />;
  return (
    <Page>
      <View style={s.note}>
        <View style={s.between}>
          <AppText role="sectionHeading" tone="brand">
            Delivery status
          </AppText>
          <View style={s.badge}>
            <AppText role="caption">
              {deliveryStatus(claim.status)}
            </AppText>
          </View>
        </View>
        <View style={s.steps}>
          <View style={s.line} />
          {['Accepted', 'Picked up', 'On the way'].map((label, i) => {
            const activeStep = claim.status === 'picked-up' ? 2 : claim.status === 'accepted' ? 0 : -1;
            return (
            <View style={s.step} key={label}>
              <View style={s.dot}>
                <AppText tone="inverse">{i < activeStep ? '✓' : i === activeStep ? '●' : '○'}</AppText>
              </View>
              <AppText role="caption">{label}</AppText>
            </View>
            );
          })}
        </View>
      </View>
      <Image
        source={require('./assets/Map.png')}
        accessibilityLabel="Illustrative delivery map"
        style={s.map}
      />
      <View style={[s.between, s.eta]}>
        <Image source={require('./assets/ClockIcon.png')} style={s.icon} />
        <View style={{ flex: 1 }}>
          <AppText tone="brand">
            {claim.status === 'claimed'
              ? 'ETA available after a volunteer accepts'
              : etaAt !== undefined
                ? now >= etaAt
                  ? 'Scheduled arrival time reached'
                  : 'Estimated arrival in ' + Math.ceil((etaAt - now) / 60_000) + ' min'
                : 'Estimated arrival in ' + getPreviewMeal(claim.mealId).minutes + ' min'}
          </AppText>
        </View>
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
          <ScreenBackdrop lightSurface />
          <HandoverQr code={handoverCode(claim, 'delivery')} size={246} />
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
  }),
);
