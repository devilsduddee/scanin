import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Button, ButtonText } from '@/components/ui/button';
import { Toast, ToastTitle, useToast } from '@/components/ui/toast';
import { ErrorBanner } from '@/components/ErrorBanner';
import { HistoryDialogs } from '@/components/HistoryDialogs';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { ScaninLogo } from '@/components/ScaninLogo';
import { MAX_PAGES, SOURCE_LABELS } from '@/lib/constants';
import { createAppError, isAppError, toAppError } from '@/lib/errors';
import { formatBytes, formatShortDate, stripPdfExtension } from '@/lib/filename';
import { downloadToUserFolder, sharePdf } from '@/services/fileService';
import { deleteHistoryItem, listHistoryItems } from '@/services/historyService';
import { appendScannedImagesToPdf } from '@/services/pdfService';
import { scanDocuments } from '@/services/scannerService';
import type { AppError, HistoryItemWithStatus } from '@/types/document';

export default function HistoryScreen() {
  const router = useRouter();
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const [items, setItems] = useState<HistoryItemWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [busyMessage, setBusyMessage] = useState('');
  const [error, setError] = useState<AppError | null>(null);
  const [selectedItem, setSelectedItem] = useState<HistoryItemWithStatus | null>(null);
  const [targetDelete, setTargetDelete] = useState<HistoryItemWithStatus | null>(null);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await listHistoryItems();
      setItems(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const showSuccessToast = (message: string) => {
    toast.show({
      placement: 'top',
      duration: 2400,
      render: ({ id }) => (
        <Toast
          nativeID={`toast-${id}`}
          action="success"
          variant="solid"
          className="rounded-control bg-success px-4 py-3"
        >
          <ToastTitle className="font-medium text-[14px] text-white">
            {message}
          </ToastTitle>
        </Toast>
      ),
    });
  };

  const handleShare = async (item: HistoryItemWithStatus) => {
    if (!item.fileExists) return;
    setError(null);
    try {
      await sharePdf(item.fileUri);
    } catch (err) {
      setError(toAppError(err, 'EXPORT_FAILED'));
    }
  };

  const handleDownload = async (item: HistoryItemWithStatus) => {
    if (!item.fileExists || isBusy) return;
    setSelectedItem(null);
    setIsBusy(true);
    setBusyMessage('Menyimpan PDF ke folder pilihan…');
    setError(null);

    try {
      const result = await downloadToUserFolder(item.fileUri, item.fileName);
      if (result.saved) {
        showSuccessToast(`Tersimpan: ${result.fileName}`);
      }
    } catch (err) {
      setError(toAppError(err, 'EXPORT_FAILED'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleOpenPreview = (item: HistoryItemWithStatus) => {
    setSelectedItem(null);
    router.push({
      pathname: '/pdf-preview',
      params: {
        uri: item.fileUri,
        name: item.fileName,
        pageCount: String(item.pageCount),
        sizeBytes: String(item.sizeBytes),
        sourceType: item.sourceType,
      },
    });
  };

  const handleEditPages = (item: HistoryItemWithStatus) => {
    setSelectedItem(null);
    router.push({
      pathname: '/delete-pages',
      params: {
        initialUri: item.fileUri,
        initialName: item.fileName,
        initialSizeBytes: String(item.sizeBytes),
        sourceType: item.sourceType,
      },
    });
  };

  const handleMergeWithOther = (item: HistoryItemWithStatus) => {
    setSelectedItem(null);
    router.push({
      pathname: '/merge-pdf',
      params: {
        initialUri: item.fileUri,
        initialName: item.fileName,
        initialSizeBytes: String(item.sizeBytes),
        sourceType: item.sourceType,
      },
    });
  };

  const handleAppendScan = async (item: HistoryItemWithStatus) => {
    if (!item.fileExists || isBusy) return;
    setSelectedItem(null);
    const remaining = MAX_PAGES - item.pageCount;
    if (remaining <= 0) {
      setError(createAppError('PAGE_LIMIT_EXCEEDED'));
      return;
    }

    setError(null);
    try {
      const scanRes = await scanDocuments({ maxPages: remaining });
      if (scanRes.status !== 'success' || scanRes.uris.length === 0) return;

      setIsBusy(true);
      setBusyMessage('Menambahkan halaman scan ke PDF…');
      const result = await appendScannedImagesToPdf(
        { uri: item.fileUri, name: item.fileName, pageCount: item.pageCount },
        scanRes.uris,
        stripPdfExtension(item.fileName)
      );
      router.push({
        pathname: '/export',
        params: {
          uri: result.uri,
          defaultName: result.defaultName,
          pageCount: String(result.pageCount),
          sizeBytes: String(result.sizeBytes),
          source: result.source,
        },
      });
    } catch (err) {
      const appErr = isAppError(err) ? err : toAppError(err, 'SCAN_FAILED');
      if (appErr.code === 'CAMERA_PERMISSION_DENIED') {
        setPermissionDialogOpen(true);
      } else {
        setError(appErr);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    const id = targetDelete.id;
    setTargetDelete(null);
    await deleteHistoryItem(id, true);
    await loadHistory();
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="flex-row items-center justify-between gap-3 border-b border-border bg-card px-4 py-3.5">
        <View className="flex-row items-center gap-3">
          <ScaninLogo size={40} variant="tile" />
          <View>
            <Text className="font-bold text-[22px] leading-7 tracking-tight text-foreground">
              Riwayat
            </Text>
            <Text className="font-sans text-[13px] leading-4 text-muted-foreground">
              Preview, edit, atau download ulang PDF
            </Text>
          </View>
        </View>
        {items.length > 0 ? (
          <View className="rounded-badge bg-muted px-2.5 py-1.5">
            <Text className="font-semibold text-[12px] text-foreground">
              {items.length} file
            </Text>
          </View>
        ) : null}
      </View>

      {error ? (
        <View className="px-4 pt-3">
          <ErrorBanner
            title={error.title}
            message={error.message}
            onDismiss={() => setError(null)}
          />
        </View>
      ) : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 14,
          paddingBottom: 24,
          flexGrow: 1,
        }}
        ItemSeparatorComponent={() => <View className="h-3" />}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              if (item.fileExists) setSelectedItem(item);
            }}
            accessibilityRole="button"
            accessibilityLabel={`${item.fileName}, ${item.pageCount} halaman. Ketuk untuk membuka menu aksi.`}
            className="rounded-card border border-border bg-card p-4"
            style={({ pressed }) => ({
              opacity: pressed && item.fileExists ? 0.9 : 1,
            })}
          >
            <View className="flex-row items-start justify-between gap-2">
              <View className="min-w-0 flex-1 gap-1.5">
                <Text
                  numberOfLines={2}
                  className="font-semibold text-[15px] leading-5 text-foreground"
                >
                  {item.fileName}
                </Text>

                <View className="flex-row flex-wrap items-center gap-2">
                  <Badge className="rounded-badge bg-muted px-2.5 py-0.5">
                    <BadgeText className="normal-case font-semibold text-[12px] text-foreground">
                      {SOURCE_LABELS[item.sourceType]}
                    </BadgeText>
                  </Badge>

                  {!item.fileExists ? (
                    <View className="flex-row items-center gap-1 rounded-badge bg-[#FEF2F2] px-2 py-0.5">
                      <Ionicons name="alert-circle-outline" size={14} color="#DC2626" />
                      <Text className="font-medium text-[12px] text-destructive">
                        File tidak ditemukan
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text className="font-sans text-[13px] leading-4 text-muted-foreground">
                  {item.pageCount} hal • {formatBytes(item.sizeBytes)} •{' '}
                  {formatShortDate(item.createdAt)}
                </Text>
              </View>

              <View className="shrink-0 flex-row items-center">
                <Pressable
                  onPress={() => handleShare(item)}
                  disabled={!item.fileExists}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !item.fileExists }}
                  accessibilityLabel={`Bagikan ${item.fileName}`}
                  hitSlop={4}
                  className="h-12 w-12 items-center justify-center rounded-full"
                  style={({ pressed }) => ({
                    opacity: !item.fileExists ? 0.35 : pressed ? 0.65 : 1,
                  })}
                >
                  <Ionicons name="share-social-outline" size={22} color="#3F72AF" />
                </Pressable>

                <Pressable
                  onPress={() => setTargetDelete(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Hapus ${item.fileName} dari riwayat`}
                  hitSlop={4}
                  className="h-12 w-12 items-center justify-center rounded-full"
                  style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
                >
                  <Ionicons name="trash-outline" size={22} color="#DC2626" />
                </Pressable>
              </View>
            </View>

            {item.fileExists ? (
              <View className="mt-3 flex-row items-center gap-2 border-t border-border pt-3">
                <Pressable
                  onPress={() => handleOpenPreview(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Preview ${item.fileName}`}
                  hitSlop={4}
                  className="min-h-[48px] flex-1 flex-row items-center justify-center gap-1.5 rounded-control bg-muted px-2"
                  style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
                >
                  <Ionicons name="eye-outline" size={17} color="#112D4E" />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    className="font-semibold text-[13px] text-foreground"
                  >
                    Preview
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => handleEditPages(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ulang ${item.fileName}`}
                  hitSlop={4}
                  className="min-h-[48px] flex-1 flex-row items-center justify-center gap-1.5 rounded-control bg-muted px-2"
                  style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
                >
                  <Ionicons name="create-outline" size={17} color="#112D4E" />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    className="font-semibold text-[13px] text-foreground"
                  >
                    Edit
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => handleDownload(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Download ulang ${item.fileName}`}
                  hitSlop={4}
                  className="min-h-[48px] flex-1 flex-row items-center justify-center gap-1.5 rounded-control bg-accent px-2"
                  style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
                >
                  <Ionicons name="download-outline" size={17} color="#FFFFFF" />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    className="font-semibold text-[13px] text-on-accent"
                  >
                    Download
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </Pressable>
        )}
        ListEmptyComponent={
          isLoading ? null : (
            <View className="flex-1 items-center justify-center px-6 py-16">
              <View
                className="mb-4 h-16 w-16 items-center justify-center rounded-card bg-muted"
                importantForAccessibility="no-hide-descendants"
              >
                <Ionicons name="document-outline" size={32} color="#4A6282" />
              </View>
              <Text className="text-center font-semibold text-[17px] leading-6 text-foreground">
                Belum ada riwayat dokumen
              </Text>
              <Text className="mt-1.5 text-center font-sans text-[14px] leading-5 text-muted-foreground">
                Hasil scan, gabung, dan hapus halaman akan muncul di sini.
              </Text>
              <Button
                onPress={() => router.navigate('/')}
                className="mt-6 min-h-[48px] rounded-control bg-accent px-6"
              >
                <ButtonText className="font-semibold text-[15px] text-on-accent">
                  Scan Dokumen
                </ButtonText>
              </Button>
            </View>
          )
        }
      />

      <HistoryDialogs
        selectedItem={selectedItem}
        targetDelete={targetDelete}
        permissionDialogOpen={permissionDialogOpen}
        bottomInset={insets.bottom}
        onCloseActions={() => setSelectedItem(null)}
        onPreview={handleOpenPreview}
        onAppendScan={handleAppendScan}
        onEditPages={handleEditPages}
        onMerge={handleMergeWithOther}
        onDownload={handleDownload}
        onCancelDelete={() => setTargetDelete(null)}
        onConfirmDelete={handleConfirmDelete}
        onClosePermission={() => setPermissionDialogOpen(false)}
      />

      <LoadingOverlay visible={isBusy} message={busyMessage} />
    </SafeAreaView>
  );
}
