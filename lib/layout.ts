import { Platform } from 'react-native';

/**
 * Android edge-to-edge (terutama MIUI/HyperOS) terkadang melaporkan insets.bottom = 0
 * sehingga tombol bawah menempel/tenggelam di balik garis gesture bar (~20-24 dp).
 * Helper ini menjaga jarak aman tanpa double-padding berlebihan di perangkat lain.
 */
export function getSafeBottomPadding(insetBottom: number, extra: number = 12): number {
  const floor = Platform.OS === 'android' ? 32 : 12;
  return Math.max(insetBottom, floor) + extra;
}

export function getTabBarBottomPadding(insetBottom: number): number {
  const floor = Platform.OS === 'android' ? 22 : 10;
  return Math.max(insetBottom, floor);
}
