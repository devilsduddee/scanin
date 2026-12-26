import React from 'react';
import { Linking, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetItem,
  ActionsheetItemText,
} from '@/components/ui/actionsheet';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button, ButtonText } from '@/components/ui/button';
import { SOURCE_LABELS } from '@/lib/constants';
import { formatBytes } from '@/lib/filename';
import { getSafeBottomPadding } from '@/lib/layout';
import type { HistoryItemWithStatus } from '@/types/document';

interface HistoryDialogsProps {
  selectedItem: HistoryItemWithStatus | null;
  targetDelete: HistoryItemWithStatus | null;
  permissionDialogOpen: boolean;
  bottomInset: number;
  onCloseActions: () => void;
  onPreview: (item: HistoryItemWithStatus) => void;
  onAppendScan: (item: HistoryItemWithStatus) => void;
  onEditPages: (item: HistoryItemWithStatus) => void;
  onMerge: (item: HistoryItemWithStatus) => void;
  onDownload: (item: HistoryItemWithStatus) => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  onClosePermission: () => void;
}

export function HistoryDialogs({
  selectedItem,
  targetDelete,
  permissionDialogOpen,
  bottomInset,
  onCloseActions,
  onPreview,
  onAppendScan,
  onEditPages,
  onMerge,
  onDownload,
  onCancelDelete,
  onConfirmDelete,
  onClosePermission,
}: HistoryDialogsProps) {
  const actions = selectedItem
    ? [
        {
          key: 'preview',
          label: 'Lihat Preview',
          icon: 'eye-outline' as const,
          accent: false,
          onPress: () => onPreview(selectedItem),
        },
        ...(selectedItem.sourceType === 'scan'
          ? [
              {
                key: 'append-scan',
                label: 'Tambah Halaman Scan',
                icon: 'camera-outline' as const,
                accent: false,
                onPress: () => onAppendScan(selectedItem),
              },
            ]
          : []),
        {
          key: 'edit',
          label: 'Edit Lagi (Hapus Halaman)',
          icon: 'create-outline' as const,
          accent: false,
          onPress: () => onEditPages(selectedItem),
        },
        {
          key: 'merge',
          label: 'Gabungkan ke PDF Lain',
          icon: 'layers-outline' as const,
          accent: false,
          onPress: () => onMerge(selectedItem),
        },
        {
          key: 'download',
          label: 'Download ke Folder HP',
          icon: 'download-outline' as const,
          accent: true,
          onPress: () => onDownload(selectedItem),
        },
      ]
    : [];

  return (
    <>
      <Actionsheet isOpen={selectedItem !== null} onClose={onCloseActions}>
        <ActionsheetBackdrop />
        <ActionsheetContent
          className="border-t border-border bg-card px-4 pt-2"
          style={{ paddingBottom: getSafeBottomPadding(bottomInset, 16) }}
        >
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator className="bg-border" />
          </ActionsheetDragIndicatorWrapper>

          {selectedItem ? (
            <View className="w-full">
              <View className="pb-3 pt-2">
                <Text
                  numberOfLines={2}
                  className="font-semibold text-[17px] leading-6 text-foreground"
                >
                  {selectedItem.fileName}
                </Text>
                <Text className="mt-0.5 font-sans text-[13px] text-muted-foreground">
                  {SOURCE_LABELS[selectedItem.sourceType]} • {selectedItem.pageCount} hal •{' '}
                  {formatBytes(selectedItem.sizeBytes)}
                </Text>
              </View>

              {actions.map((action) => (
                <ActionsheetItem
                  key={action.key}
                  onPress={action.onPress}
                  className="min-h-[56px] w-full flex-row items-center gap-3.5 rounded-control px-3 py-2.5"
                >
                  <View
                    className={`h-10 w-10 items-center justify-center rounded-control ${
                      action.accent ? 'bg-accent' : 'bg-muted'
                    }`}
                  >
                    <Ionicons
                      name={action.icon}
                      size={20}
                      color={action.accent ? '#FFFFFF' : '#112D4E'}
                    />
                  </View>
                  <ActionsheetItemText className="font-semibold text-[15px] text-foreground">
                    {action.label}
                  </ActionsheetItemText>
                </ActionsheetItem>
              ))}
            </View>
          ) : null}
        </ActionsheetContent>
      </Actionsheet>

      <AlertDialog isOpen={targetDelete !== null} onClose={onCancelDelete}>
        <AlertDialogBackdrop />
        <AlertDialogContent className="rounded-card border border-border bg-card p-5">
          <AlertDialogHeader>
            <Text className="font-semibold text-[18px] text-foreground">
              Hapus dari Riwayat?
            </Text>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <Text className="font-sans text-[14px] leading-5 text-muted-foreground">
              {targetDelete?.fileExists
                ? `Catatan dan salinan "${targetDelete.fileName}" buatan Scanin akan dihapus. File sumber asli di luar aplikasi tetap aman.`
                : `Catatan "${targetDelete?.fileName ?? ''}" akan dibersihkan dari Riwayat.`}
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter className="mt-2 flex-row justify-end gap-3">
            <Button
              variant="outline"
              onPress={onCancelDelete}
              className="min-h-[48px] rounded-control border-border px-4"
            >
              <ButtonText className="font-medium text-[14px] text-foreground">
                Batal
              </ButtonText>
            </Button>
            <Button
              onPress={onConfirmDelete}
              className="min-h-[48px] rounded-control bg-destructive px-4"
            >
              <ButtonText className="font-semibold text-[14px] text-white">
                Hapus
              </ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog isOpen={permissionDialogOpen} onClose={onClosePermission}>
        <AlertDialogBackdrop />
        <AlertDialogContent className="rounded-card border border-border bg-card p-5">
          <AlertDialogHeader>
            <Text className="font-semibold text-[18px] text-foreground">
              Izin kamera diperlukan
            </Text>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <Text className="font-sans text-[14px] leading-5 text-muted-foreground">
              Izin kamera diperlukan untuk memindai halaman tambahan. Aktifkan di Pengaturan HP.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter className="mt-2 flex-row justify-end gap-3">
            <Button
              variant="outline"
              onPress={onClosePermission}
              className="min-h-[48px] rounded-control border-border px-4"
            >
              <ButtonText className="font-medium text-[14px] text-foreground">
                Batal
              </ButtonText>
            </Button>
            <Button
              onPress={() => {
                onClosePermission();
                Linking.openSettings().catch(() => {});
              }}
              className="min-h-[48px] rounded-control bg-accent px-4"
            >
              <ButtonText className="font-semibold text-[14px] text-on-accent">
                Pengaturan
              </ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
