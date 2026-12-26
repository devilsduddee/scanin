import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Spinner } from '@/components/ui/spinner';
import type { ThumbnailStatus } from '@/types/document';

interface PageThumbnailCardProps {
  pageNumber: number;
  imageUri?: string;
  status?: ThumbnailStatus;
  isMarkedForDelete?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  accessibilityLabel?: string;
  width?: number;
  imageHeight?: number;
}

export function PageThumbnailCard({
  pageNumber,
  imageUri,
  status = 'ready',
  isMarkedForDelete = false,
  onPress,
  onRemove,
  accessibilityLabel,
  width,
  imageHeight = 220,
}: PageThumbnailCardProps) {
  const borderClass = isMarkedForDelete
    ? 'border-2 border-destructive'
    : 'border border-border';

  const containerStyle = width ? { width } : undefined;
  const thumbBg = imageUri && status === 'ready' ? '#FFFFFF' : '#DBE2EF';

  const content = (
    <View
      style={containerStyle}
      className={`overflow-hidden rounded-card bg-card ${borderClass}`}
    >
      <View
        style={{ height: imageHeight, width: '100%', backgroundColor: thumbBg }}
        className="relative items-center justify-center"
      >
        {imageUri && status === 'ready' ? (
          <Image
            source={{ uri: imageUri }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
          />
        ) : status === 'loading' ? (
          <Spinner size="small" color="#112D4E" />
        ) : (
          <View className="items-center gap-1.5 px-2">
            <Ionicons name="document-text-outline" size={28} color="#4A6282" />
            <Text className="font-medium text-[12px] text-muted-foreground">
              Hal {pageNumber}
            </Text>
          </View>
        )}

        {isMarkedForDelete ? (
          <View
            className="absolute inset-0 items-center justify-center gap-1"
            style={{ backgroundColor: 'rgba(17, 45, 78, 0.56)' }}
          >
            <View className="flex-row items-center gap-1.5 rounded-badge bg-destructive px-2.5 py-1">
              <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
              <Text className="font-semibold text-[12px] text-white">Hapus</Text>
            </View>
          </View>
        ) : null}

        {onRemove ? (
          <Pressable
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel={`Hapus halaman ${pageNumber}`}
            hitSlop={8}
            className="absolute right-1.5 top-1.5 h-10 w-10 items-center justify-center rounded-full"
            style={({ pressed }) => ({
              backgroundColor: 'rgba(17, 45, 78, 0.85)',
              opacity: pressed ? 0.72 : 1,
            })}
          >
            <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>

      <View className="flex-row items-center justify-between border-t border-border px-3 py-2">
        <Text className="font-medium text-[12px] text-foreground">
          Halaman {pageNumber}
        </Text>
        {isMarkedForDelete ? (
          <Ionicons name="close-circle" size={18} color="#DC2626" />
        ) : onPress ? (
          <Ionicons name="trash-outline" size={16} color="#4A6282" />
        ) : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ selected: isMarkedForDelete }}
        accessibilityLabel={
          accessibilityLabel ??
          (isMarkedForDelete
            ? `Halaman ${pageNumber}, ditandai hapus. Ketuk untuk membatalkan.`
            : `Halaman ${pageNumber}. Ketuk untuk menandai hapus.`)
        }
        style={({ pressed }) => ({
          width,
          opacity: pressed ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        })}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={containerStyle}>{content}</View>;
}
