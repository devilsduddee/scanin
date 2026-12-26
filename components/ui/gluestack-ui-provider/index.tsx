import React from 'react';
import { config } from './config';
import { View, ViewProps } from 'react-native';
import { OverlayProvider } from '@gluestack-ui/core/overlay/creator';
import { ToastProvider } from '@gluestack-ui/core/toast/creator';

export type ModeType = 'light' | 'dark' | 'system';

export function GluestackUIProvider({
  children,
  style,
}: {
  mode?: ModeType;
  children?: React.ReactNode;
  style?: ViewProps['style'];
}) {
  // Scanin v1 dikunci ke satu palet resmi (#F9F7F7 / #DBE2EF / #3F72AF / #112D4E)
  // dan tidak pernah memanggil Appearance.setColorScheme(null) yang memicu NPE di Android SDK 54.
  return (
    <View
      style={[
        config.light,
        { flex: 1, height: '100%', width: '100%', backgroundColor: '#F9F7F7' },
        style,
      ]}
    >
      <OverlayProvider>
        <ToastProvider>{children}</ToastProvider>
      </OverlayProvider>
    </View>
  );
}
