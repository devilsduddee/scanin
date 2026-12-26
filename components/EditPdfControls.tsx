import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, ButtonText } from '@/components/ui/button';
import { getSafeBottomPadding } from '@/lib/layout';

export type EditAddMode = 'scan' | 'merge' | null;

interface DeletePagesHeaderProps {
  hasPdf: boolean;
  isEditMode: boolean;
  documentName: string;
  isBusy: boolean;
  onBack: () => void;
  onRename: () => void;
  onPickAnother: () => void;
}

export function DeletePagesHeader({
  hasPdf,
  isEditMode,
  documentName,
  isBusy,
  onBack,
  onRename,
  onPickAnother,
}: DeletePagesHeaderProps) {
  return (
    <View className="min-h-[56px] flex-row items-center justify-between border-b border-border bg-card px-2 py-2">
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        className="h-12 w-12 items-center justify-center rounded-full"
        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
      >
        <Ionicons name="arrow-back" size={24} color="#112D4E" />
      </Pressable>

      {hasPdf && isEditMode ? (
        <Pressable
          onPress={onRename}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel={`Ubah nama file ${documentName}`}
          className="min-h-[48px] flex-1 flex-row items-center gap-1.5 px-1 pr-3"
          style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
        >
          <Text
            numberOfLines={1}
            className="shrink font-semibold text-[17px] leading-6 text-foreground"
          >
            {documentName}
          </Text>
          <Ionicons name="pencil-outline" size={16} color="#3F72AF" />
        </Pressable>
      ) : (
        <Text
          numberOfLines={1}
          className="flex-1 px-1 font-semibold text-[17px] leading-6 text-foreground"
        >
          {hasPdf ? documentName : 'Hapus Halaman PDF'}
        </Text>
      )}

      {hasPdf && !isEditMode ? (
        <Pressable
          onPress={onPickAnother}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel="Ganti file PDF"
          className="min-h-[48px] justify-center rounded-control px-3"
          style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
        >
          <Text className="font-semibold text-[14px] text-accent">
            Ganti File
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

interface AddContentCardProps {
  mode: Exclude<EditAddMode, null>;
  width: number;
  imageHeight: number;
  remainingSlots: number;
  disabled: boolean;
  onPress: () => void;
}

export function AddContentCard({
  mode,
  width,
  imageHeight,
  remainingSlots,
  disabled,
  onPress,
}: AddContentCardProps) {
  const isScan = mode === 'scan';
  const label = isScan ? 'Tambah Scan' : 'Tambah PDF';
  const icon = isScan ? 'camera-outline' : 'layers-outline';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${label}, sisa ${remainingSlots} halaman`}
      style={({ pressed }) => ({
        width,
        minHeight: imageHeight + 38,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: '#3F72AF',
        opacity: pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
      className="items-center justify-center rounded-card bg-card px-3"
    >
      <View
        className="mb-3 h-12 w-12 items-center justify-center rounded-full bg-muted"
        importantForAccessibility="no-hide-descendants"
      >
        <Ionicons name={icon} size={24} color="#112D4E" />
      </View>
      <Text className="text-center font-semibold text-[14px] text-foreground">
        {label}
      </Text>
      <Text className="mt-1 text-center font-sans text-[12px] text-muted-foreground">
        Sisa {remainingSlots} hal
      </Text>
    </Pressable>
  );
}

interface DeletePagesFooterProps {
  addMode: EditAddMode;
  remainingSlots: number;
  remainingCount: number;
  isBusy: boolean;
  canSave: boolean;
  bottomInset: number;
  onAddContent: () => void;
  onSave: () => void;
}

export function DeletePagesFooter({
  addMode,
  remainingSlots,
  remainingCount,
  isBusy,
  canSave,
  bottomInset,
  onAddContent,
  onSave,
}: DeletePagesFooterProps) {
  const isScan = addMode === 'scan';
  const addLabel = isScan ? 'Tambah Scan' : 'Tambah PDF';
  const addIcon = isScan ? 'camera-outline' : 'layers-outline';

  return (
    <View
      className={`border-t border-border bg-card px-4 pt-3 ${addMode ? 'flex-row gap-2.5' : ''}`}
      style={{ paddingBottom: getSafeBottomPadding(bottomInset) }}
    >
      {addMode ? (
        <Button
          variant="outline"
          onPress={onAddContent}
          isDisabled={isBusy || remainingSlots <= 0}
          style={{ opacity: 1 }}
          className={`min-h-[48px] min-w-0 flex-1 rounded-control px-3 ${
            remainingSlots > 0 ? 'border-border bg-card' : 'border-border bg-muted'
          }`}
        >
          <Ionicons
            name={addIcon}
            size={18}
            color={remainingSlots > 0 ? '#112D4E' : '#4A6282'}
          />
          <ButtonText
            numberOfLines={1}
            adjustsFontSizeToFit
            className={`font-semibold text-[14px] ${
              remainingSlots > 0 ? 'text-foreground' : 'text-muted-foreground'
            }`}
          >
            {addLabel}
          </ButtonText>
        </Button>
      ) : null}

      <Button
        onPress={onSave}
        isDisabled={!canSave}
        style={{ opacity: 1 }}
        className={`min-h-[48px] min-w-0 rounded-control px-3 ${
          addMode ? 'flex-[1.35]' : 'w-full'
        } ${canSave ? 'bg-accent' : 'bg-muted'}`}
      >
        <ButtonText
          numberOfLines={1}
          adjustsFontSizeToFit
          className={`font-semibold text-[15px] ${canSave ? 'text-on-accent' : 'text-muted-foreground'}`}
        >
          Simpan PDF Baru ({remainingCount} hal)
        </ButtonText>
      </Button>
    </View>
  );
}
