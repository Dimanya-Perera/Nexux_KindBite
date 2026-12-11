import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { purchase, useWallet } from '@/shared/wallet';
import { palette } from '@/ui/theme';
import { art } from './art';
import { cabinet, catalogue, categoryLayers, type ShopTab } from './catalogue';
import { Caption, Picture } from './PetUI';

const tabs = ['food', 'dress', 'decorate'] as const;
const labels = { food: 'Food', dress: 'Dress Up', decorate: 'Decorate' };
export function ShopScreen() {
  const router = useRouter();
  const { tab: requested } = useLocalSearchParams<{ tab?: string }>();
  const tab: ShopTab =
    requested === 'dress' || requested === 'decorate' ? requested : 'food';
  const wallet = useWallet();
  const [message, setMessage] = useState('');
  const unit = Math.min(useWindowDimensions().width, 560) / 440;
  const rect = (x: number, y: number, w: number, h: number) => ({
    position: 'absolute' as const,
    left: x * unit,
    top: y * unit,
    width: w * unit,
    height: h * unit,
  });
  return (
    <View style={s.screen}>
      <View style={{ width: 440 * unit, flex: 1, overflow: 'hidden' }}>
        <Image
          source={art.foodRoomBackground}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, s.full]}
        />
        <ScrollView
          key={tab}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ height: 1460 * unit }}
        >
          {cabinet.map((layer) => (
            <Image
              key={layer.name}
              source={art[layer.img]}
              style={rect(layer.x, layer.y, layer.w, layer.h)}
              resizeMode="cover"
            />
          ))}
          {categoryLayers[tab].map((layer, i) => (
            <Pressable
              key={layer.name}
              accessibilityRole="tab"
              accessibilityLabel={labels[tabs[i]]}
              accessibilityState={{ selected: tab === tabs[i] }}
              onPress={() => {
                setMessage('');
                router.setParams({ tab: tabs[i] });
              }}
              style={rect(layer.x, layer.y, layer.w, layer.h)}
            >
              <Image
                source={art[layer.img]}
                style={s.full}
                resizeMode="stretch"
              />
            </Pressable>
          ))}
          {catalogue[tab].map((item) => {
            const owned = wallet.owned.includes(item.img);
            return (
              <Fragment key={item.img}>
                <Image
                  source={art[item.img]}
                  style={rect(item.x, item.y, item.w, item.h)}
                  resizeMode="contain"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    owned
                      ? item.name + ' purchased'
                      : 'Buy ' + item.name + ' for ' + item.price + ' coins'
                  }
                  disabled={!wallet.ready || owned}
                  onPress={() => {
                    setMessage('');
                    purchase(item.img, item.price).catch((e) =>
                      setMessage(e.message),
                    );
                  }}
                  hitSlop={{ top: 5, bottom: 5 }}
                  style={[rect(item.bx, item.by, 88, 32), s.price]}
                >
                  {!owned && (
                    <Picture name="dashboardGoldCoinImage" size={23 * unit} />
                  )}
                  <Caption size={16 * unit} weight={500} color="white">
                    {owned ? '✓' : item.price}
                  </Caption>
                </Pressable>
              </Fragment>
            );
          })}
        </ScrollView>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Image
            accessibilityLabel="Podium"
            source={art.foodPodium}
            style={{
              position: 'absolute',
              bottom: -22 * unit,
              left: 0,
              width: 171 * unit,
              height: 90 * unit,
            }}
            resizeMode="stretch"
          />
          <Image
            accessibilityLabel="Milo"
            source={
              wallet.owned.includes('dressRedBandanaScarf')
                ? art.wornPuppy
                : art.foodPuppy
            }
            style={{
              position: 'absolute',
              bottom: 27 * unit,
              left: 5 * unit,
              width: 160 * unit,
              height: 252 * unit,
            }}
            resizeMode="cover"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Milo’s room"
          style={s.back}
          onPress={() => router.dismissTo('/pet')}
        >
          <Image source={require('./assets/BackButton.png')} style={s.full} />
        </Pressable>
        {!!(message || wallet.error) && (
          <View style={s.notice}>
            <Caption>{message || wallet.error}</Caption>
          </View>
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: palette.cream },
  full: { width: '100%', height: '100%' },
  price: {
    backgroundColor: palette.forest,
    borderRadius: 24,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: { position: 'absolute', left: 7, top: 7, width: 44, height: 44 },
  notice: {
    position: 'absolute',
    top: 6,
    alignSelf: 'center',
    padding: 10,
    backgroundColor: palette.cream,
    borderRadius: 12,
  },
});
