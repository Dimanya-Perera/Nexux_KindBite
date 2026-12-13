import { StyleSheet, View } from 'react-native';
import type { VehicleType } from './registrationDraft';

const STROKE = '#1D3B2A';

export function VehicleIcon({ type }: { type: VehicleType }) {
  if (type === 'bicycle') {
    return (
      <View style={styles.box}>
        <View style={[styles.wheel, { left: 2, bottom: 2 }]} />
        <View style={[styles.wheel, { right: 2, bottom: 2 }]} />
        <View style={styles.bikeFrameTop} />
        <View style={styles.bikeFrameDown} />
        <View style={styles.bikeSeat} />
        <View style={styles.bikeHandle} />
      </View>
    );
  }

  if (type === 'car') {
    return (
      <View style={styles.box}>
        <View style={styles.carRoof} />
        <View style={styles.carBody} />
        <View style={[styles.wheel, { left: 5, bottom: 2 }]} />
        <View style={[styles.wheel, { right: 5, bottom: 2 }]} />
      </View>
    );
  }

  if (type === 'van') {
    return (
      <View style={styles.box}>
        <View style={styles.vanCargo} />
        <View style={styles.vanCab} />
        <View style={[styles.wheel, { left: 5, bottom: 2 }]} />
        <View style={[styles.wheel, { right: 5, bottom: 2 }]} />
      </View>
    );
  }

  // motorbike / scooter
  return (
    <View style={styles.box}>
      <View style={[styles.wheel, { left: 3, bottom: 2 }]} />
      <View style={[styles.wheel, { right: 3, bottom: 2 }]} />
      <View style={styles.scooterDeck} />
      <View style={styles.scooterSeat} />
      <View style={styles.scooterStem} />
      <View style={styles.scooterHandle} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 44,
    height: 28,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wheel: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1.8,
    borderColor: STROKE,
    backgroundColor: '#FFFFFF',
  },
  bikeFrameTop: {
    position: 'absolute',
    left: 11,
    top: 10,
    width: 19,
    height: 2,
    backgroundColor: STROKE,
  },
  bikeFrameDown: {
    position: 'absolute',
    left: 15,
    top: 11,
    width: 14,
    height: 10,
    borderLeftWidth: 1.8,
    borderBottomWidth: 1.8,
    borderColor: STROKE,
    transform: [{ skewX: '-22deg' }],
  },
  bikeSeat: {
    position: 'absolute',
    left: 11,
    top: 6,
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: STROKE,
  },
  bikeHandle: {
    position: 'absolute',
    right: 9,
    top: 5,
    width: 7,
    height: 8,
    borderTopWidth: 1.8,
    borderRightWidth: 1.8,
    borderColor: STROKE,
  },
  carRoof: {
    position: 'absolute',
    top: 5,
    left: 10,
    width: 22,
    height: 10,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1.8,
    borderBottomWidth: 0,
    borderColor: STROKE,
  },
  carBody: {
    position: 'absolute',
    bottom: 7,
    left: 2,
    right: 2,
    height: 9,
    borderRadius: 4,
    borderWidth: 1.8,
    borderColor: STROKE,
    backgroundColor: '#FFFFFF',
  },
  vanCargo: {
    position: 'absolute',
    bottom: 7,
    left: 2,
    width: 26,
    height: 16,
    borderTopLeftRadius: 3,
    borderWidth: 1.8,
    borderColor: STROKE,
    backgroundColor: '#FFFFFF',
  },
  vanCab: {
    position: 'absolute',
    bottom: 7,
    right: 2,
    width: 15,
    height: 12,
    borderTopRightRadius: 6,
    borderWidth: 1.8,
    borderLeftWidth: 0,
    borderColor: STROKE,
    backgroundColor: '#FFFFFF',
  },
  scooterDeck: {
    position: 'absolute',
    bottom: 7,
    left: 7,
    right: 8,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.8,
    borderColor: STROKE,
    backgroundColor: '#FFFFFF',
  },
  scooterSeat: {
    position: 'absolute',
    left: 7,
    top: 8,
    width: 12,
    height: 3,
    borderRadius: 2,
    backgroundColor: STROKE,
  },
  scooterStem: {
    position: 'absolute',
    right: 10,
    top: 6,
    width: 2,
    height: 14,
    backgroundColor: STROKE,
    transform: [{ rotate: '-14deg' }],
  },
  scooterHandle: {
    position: 'absolute',
    right: 8,
    top: 5,
    width: 7,
    height: 2,
    borderRadius: 1,
    backgroundColor: STROKE,
  },
});
