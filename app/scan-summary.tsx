import React, { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Linking,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button, ButtonText } from '@/components/ui/button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { PageThumbnailCard } from '@/components/PageThumbnailCard';
import { MAX_PAGES } from '@/lib/constants';
import { createAppError, isAppError, toAppError } from '@/lib/errors';
import { getSafeBottomPadding } from '@/lib/layout';
import { cleanupTempFiles } from '@/services/fileService';
import { buildPdfFromImages } from '@/services/pdfService';
import { scanDocuments } from '@/services/scannerService';
import type { AppError, ScannedPage } from '@/types/document';

function parseInitialUris(raw: string | string[] | undefined): string[] {
  if (!raw || Array.isArray(raw)) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && item.length > 0)
      : [];
  } catch {
    return [];
  }
}

export default function ScanSummaryScreen() {
  const { uris: rawUris } = useLocalSearchParams<{ uris?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const cardWidth = Math.floor((screenWidth - 16 * 2 - 12) / 2);
  const imageHeight = Math.round(cardWidth * 1.38);

  const [pages, setPages] = useState<ScannedPage[]>(() =>
    parseInitialUris(rawUris).map((uri, index) => ({
      id: `${index}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      uri,
      pageNumber: index + 1,
    }))
  );
  const [error, setError] = useState<AppError | null>(null);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [isScanningMore, setIsScanningMore] = useState(false);

  const requestLeave = useCallback(() => {
    if (pages.length > 0) {
      setDiscardDialogOpen(true);
      return;
    }
    router.back();
  }, [pages.length, router]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isBuilding) return true;
      requestLeave();
      return true;
    });
    return () => subscription.remove();
  }, [isBuilding, requestLeave]);

  const handleConfirmDiscard = () => {
    setDiscardDialogOpen(false);
    cleanupTempFiles();
    router.back();
  };

  const handleRemovePage = (pageId: string) => {
    setPages((prev) =>
      prev
        .filter((page) => page.id !== pageId)
        .map((page, index) => ({ ...page, pageNumber: index + 1 }))
    );
  };

  const handleScanMore = async () => {
    const remaining = MAX_PAGES - pages.length;
    if (remaining <= 0) {
      setError(
        createAppError(
          'PAGE_LIMIT_EXCEEDED',
          `Batas aman v1 maksimal ${MAX_PAGES} halaman per dokumen.`
        )
      );
      return;
    }

    if (isScanningMore || isBuilding) return;
    setIsScanningMore(true);
    setError(null);

    try {
      const result = await scanDocuments({ maxPages: remaining });
      if (result.status === 'success' && result.uris.length > 0) {
        setPages((prev) => {
          const added = result.uris.map((uri, index) => ({
            id: `${prev.length + index}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            uri,
            pageNumber: prev.length + index + 1,
          }));
          return [...prev, ...added].slice(0, MAX_PAGES);
        });
      }
    } catch (err) {
      const appErr = isAppError(err) ? err : toAppError(err, 'SCAN_FAILED');
      if (appErr.code === 'CAMERA_PERMISSION_DENIED') {
        setPermissionDialogOpen(true);
      } else {
        setError(appErr);
      }
    } finally {
      setIsScanningMore(false);
    }
  };

  const handleSaveAndShare = async () => {
    if (pages.length === 0 || isBuilding) return;
    setIsBuilding(true);
    setError(null);

    try {
      const result = await buildPdfFromImages(pages.map((p) => p.uri));
      router.replace({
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
      setError(toAppError(err, 'EXPORT_FAILED'));
    } finally {
      setIsBuilding(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="min-h-[56px] flex-row items-center justify-between border-b border-border bg-card px-2 py-2">
        <Pressable
          onPress={requestLeave}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          className="h-12 w-12 items-center justify-center rounded-full"
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="arrow-back" size={24} color="#112D4E" />
        </Pressable>

        <Text
          numberOfLines={1}
          className="flex-1 px-1 font-semibold text-[17px] leading-6 text-foreground"
        >
          Hasil Scan ({pages.length} hal)
        </Text>

        <Pressable
          onPress={handleScanMore}
          disabled={isScanningMore || pages.length >= MAX_PAGES}
          accessibilityRole="button"
          accessibilityLabel="Scan lagi"
          className="min-h-[48px] flex-row items-center justify-center gap-1 rounded-control px-3"
          style={({ pressed }) => ({
            opacity: isScanningMore || pages.length >= MAX_PAGES ? 0.45 : pressed ? 0.65 : 1,
          })}
        >
          <Ionicons name="add" size={18} color="#3F72AF" />
          <Text className="font-semibold text-[14px] text-accent">
            Scan Lagi
          </Text>
        </Pressable>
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
        style={{ flex: 1 }}
        data={pages}
        keyExtractor={(item) => item.id}
        numColumns={2}
        removeClippedSubviews={false}
        initialNumToRender={8}
        windowSize={7}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 20,
          flexGrow: 1,
        }}
        columnWrapperStyle={{ gap: 12, marginBottom: 12 }}
        renderItem={({ item }) => (
          <PageThumbnailCard
            pageNumber={item.pageNumber}
            imageUri={item.uri}
            status="ready"
            width={cardWidth}
            imageHeight={imageHeight}
            onRemove={() => handleRemovePage(item.id)}
          />
        )}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center px-6 py-16">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-card bg-muted">
              <Ionicons name="camera-outline" size={32} color="#4A6282" />
            </View>
            <Text className="text-center font-semibold text-[17px] text-foreground">
              Belum ada halaman scan
            </Text>
            <Text className="mt-1.5 text-center font-sans text-[14px] leading-5 text-muted-foreground">
              Tambahkan minimal 1 halaman untuk membuat PDF.
            </Text>
            <Button
              onPress={handleScanMore}
              className="mt-6 min-h-[48px] rounded-control bg-accent px-6"
            >
              <ButtonText className="font-semibold text-[15px] text-on-accent">
                Scan Halaman
              </ButtonText>
            </Button>
          </View>
        }
      />

      <View
        className="border-t border-border bg-card px-4 pt-3"
        style={{ paddingBottom: getSafeBottomPadding(insets.bottom) }}
      >
        <Button
          onPress={handleSaveAndShare}
          isDisabled={pages.length === 0 || isBuilding}
          style={{ opacity: 1 }}
          className={`min-h-[48px] w-full rounded-control ${pages.length > 0 && !isBuilding ? 'bg-accent' : 'bg-muted'}`}
        >
          <ButtonText
            className={`font-semibold text-[15px] ${pages.length > 0 && !isBuilding ? 'text-on-accent' : 'text-muted-foreground'}`}
          >
            Simpan & Bagikan PDF
          </ButtonText>
        </Button>
      </View>

      <LoadingOverlay visible={isBuilding} message="Menyusun PDF… Mohon tunggu sebentar." />

      <AlertDialog isOpen={discardDialogOpen} onClose={() => setDiscardDialogOpen(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent className="rounded-card border border-border bg-card p-5">
          <AlertDialogHeader>
            <Text className="font-semibold text-[18px] text-foreground">
              Buang hasil scan ini?
            </Text>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <Text className="font-sans text-[14px] leading-5 text-muted-foreground">
              {pages.length} halaman yang baru dipindai belum disimpan menjadi PDF.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter className="mt-2 flex-row justify-end gap-3">
            <Button
              variant="outline"
              onPress={() => setDiscardDialogOpen(false)}
              className="min-h-[48px] rounded-control border-border px-4"
            >
              <ButtonText className="font-medium text-[14px] text-foreground">
                Lanjutkan
              </ButtonText>
            </Button>
            <Button
              onPress={handleConfirmDiscard}
              className="min-h-[48px] rounded-control bg-destructive px-4"
            >
              <ButtonText className="font-semibold text-[14px] text-white">
                Buang
              </ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog isOpen={permissionDialogOpen} onClose={() => setPermissionDialogOpen(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent className="rounded-card border border-border bg-card p-5">
          <AlertDialogHeader>
            <Text className="font-semibold text-[18px] text-foreground">
              Izin kamera diperlukan
            </Text>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <Text className="font-sans text-[14px] leading-5 text-muted-foreground">
              Izin kamera diperlukan untuk memindai dokumen. Aktifkan di Pengaturan HP.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter className="mt-2 flex-row justify-end gap-3">
            <Button
              variant="outline"
              onPress={() => setPermissionDialogOpen(false)}
              className="min-h-[48px] rounded-control border-border px-4"
            >
              <ButtonText className="font-medium text-[14px] text-foreground">
                Batal
              </ButtonText>
            </Button>
            <Button
              onPress={() => {
                setPermissionDialogOpen(false);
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
    </SafeAreaView>
  );
}
