import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type BannerVariant = 'error' | 'warning' | 'info';

interface ErrorBannerProps {
  title?: string;
  message: string;
  variant?: BannerVariant;
  onDismiss?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

const VARIANT_STYLES: Record<
  BannerVariant,
  { container: string; icon: keyof typeof Ionicons.glyphMap; iconColor: string }
> = {
  error: {
    container: 'bg-[#FEF2F2] border-destructive',
    icon: 'alert-circle',
    iconColor: '#DC2626',
  },
  warning: {
    container: 'bg-[#FFFBEB] border-warning',
    icon: 'warning',
    iconColor: '#B45309',
  },
  info: {
    container: 'bg-muted border-border',
    icon: 'information-circle',
    iconColor: '#112D4E',
  },
};

export function ErrorBanner({
  title,
  message,
  variant = 'error',
  onDismiss,
  actionLabel,
  onAction,
}: ErrorBannerProps) {
  const style = VARIANT_STYLES[variant];

  return (
    <View
      accessibilityRole={variant === 'info' ? 'text' : 'alert'}
      accessibilityLiveRegion={variant === 'info' ? 'none' : 'polite'}
      className={`rounded-control border p-3.5 ${style.container}`}
    >
      <View className="flex-row items-start gap-3">
        <View className="pt-0.5" importantForAccessibility="no-hide-descendants">
          <Ionicons name={style.icon} size={20} color={style.iconColor} />
        </View>

        <View className="flex-1 gap-1">
          {title ? (
            <Text className="font-semibold text-[15px] leading-5 text-foreground">
              {title}
            </Text>
          ) : null}
          <Text className="font-sans text-[14px] leading-5 text-foreground">
            {message}
          </Text>

          {actionLabel && onAction ? (
            <Pressable
              onPress={onAction}
              accessibilityRole="button"
              accessibilityLabel={actionLabel}
              hitSlop={8}
              className="mt-1.5 min-h-[48px] justify-center self-start"
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Text className="font-semibold text-[14px] text-foreground underline">
                {actionLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {onDismiss ? (
          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Tutup pesan"
            hitSlop={8}
            className="-my-2 -mr-2 h-12 w-12 items-center justify-center rounded-full"
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name="close" size={20} color="#4A6282" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
