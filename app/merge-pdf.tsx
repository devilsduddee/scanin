import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, ButtonText } from '@/components/ui/button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { MAX_BYTES, MAX_MB, MAX_PAGES } from '@/lib/constants';
import { createAppError, isAppError, toAppError } from '@/lib/errors';
import { formatBytes } from '@/lib/filename';
import { getSafeBottomPadding } from '@/lib/layout';
import { pickPdfFiles } from '@/services/fileService';
import { inspectPdf, mergePdfs } from '@/services/pdfService';
import type { AppError, PdfFileItem } from '@/types/document';

export default function MergePdfScreen() {
  const params = useLocalSearchParams<{
    initialUri?: string;
    initialName?: string;
    initialSizeBytes?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [queue, setQueue] = useState<PdfFileItem[]>([]);
  const [error, setError] = useState<AppError | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [busyMessage, setBusyMessage] = useState('');
  const preloadedUriRef = useRef<string | null>(null);

  useEffect(() => {
    const initialUri = typeof params.initialUri === 'string' ? params.initialUri : '';
    if (!initialUri || preloadedUriRef.current === initialUri) return;
    preloadedUriRef.current = initialUri;
    const initialName = typeof params.initialName === 'string' ? params.initialName : 'dokumen.pdf';
    const initialSize = Number(params.initialSizeBytes ?? 0) || 0;

    setIsBusy(true);
    setBusyMessage('Memeriksa file PDF…');
    inspectPdf(initialUri, initialName, initialSize)
      .then((item) => {
        setQueue((prev) => (prev.some((q) => q.uri === item.uri) ? prev : [item, ...prev]));
      })
      .catch((err) => {
        setError(toAppError(err, 'PDF_CORRUPTED'));
      })
      .finally(() => {
        setIsBusy(false);
      });
  }, [params.initialUri, params.initialName, params.initialSizeBytes]);

  const totals = useMemo(() => {
    const pages = queue.reduce((sum, item) => sum + item.pageCount, 0);
    const bytes = queue.reduce((sum, item) => sum + item.sizeBytes, 0);
    return { pages, bytes };
  }, [queue]);

  const canMerge = queue.length >= 2 && !isBusy;

  const handleAddPdf = async () => {
    if (isBusy) return;
    setError(null);

    try {
      const picked = await pickPdfFiles(true);
      if (picked.length === 0) return;

      setIsBusy(true);
      setBusyMessage('Memeriksa file PDF…');

      let runningPages = totals.pages;
      let runningBytes = totals.bytes;
      const accepted: PdfFileItem[] = [];
      let firstError: AppError | null = null;

      for (const file of picked) {
        try {
          const item = await inspectPdf(file.uri, file.name, file.sizeBytes);
          if (runningPages + item.pageCount > MAX_PAGES) {
            throw createAppError('PAGE_LIMIT_EXCEEDED');
          }
          if (runningBytes + item.sizeBytes > MAX_BYTES) {
            throw createAppError('FILE_TOO_LARGE');
          }
          runningPages += item.pageCount;
          runningBytes += item.sizeBytes;
          accepted.push(item);
        } catch (err) {
          if (!firstError) {
            firstError = isAppError(err) ? err : toAppError(err, 'PDF_CORRUPTED');
          }
        }
      }

      if (accepted.length > 0) {
        setQueue((prev) => [...prev, ...accepted]);
      }
      if (firstError) {
        setError(firstError);
      }
    } catch (err) {
      setError(toAppError(err, 'PDF_CORRUPTED'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleRemoveItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = async () => {
    if (!canMerge) return;
    setIsBusy(true);
    setBusyMessage('Menggabungkan dokumen… Mohon tunggu sebentar.');
    setError(null);

    try {
      const result = await mergePdfs(queue);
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
      setIsBusy(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="min-h-[56px] flex-row items-center border-b border-border bg-card px-2 py-2">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          className="h-12 w-12 items-center justify-center rounded-full"
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="arrow-back" size={24} color="#112D4E" />
        </Pressable>
        <Text className="flex-1 px-1 font-semibold text-[17px] leading-6 text-foreground">
          Gabung PDF
        </Text>
      </View>

      <View className="gap-3 px-4 pt-3">
        <ErrorBanner
          variant="info"
          message={`Maksimal ${MAX_PAGES} halaman total / ±${MAX_MB} MB • File asli tidak berubah`}
        />

        {error ? (
          <ErrorBanner
            title={error.title}
            message={error.message}
            onDismiss={() => setError(null)}
          />
        ) : null}

        {queue.length > 0 ? (
          <Text className="font-medium text-[13px] text-muted-foreground">
            {queue.length} file dipilih • Total {totals.pages} hal • {formatBytes(totals.bytes)}
          </Text>
        ) : null}
      </View>

      <FlatList
        style={{ flex: 1 }}
        data={queue}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 20,
          flexGrow: 1,
        }}
        ItemSeparatorComponent={() => <View className="h-3" />}
        renderItem={({ item, index }) => (
          <View className="flex-row items-center gap-3 rounded-card border border-border bg-card p-3.5">
            <View className="min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-badge bg-muted px-2 py-1">
              <Text className="font-semibold text-[14px] text-foreground">
                {index + 1}
              </Text>
            </View>

            <View className="min-w-0 flex-1 gap-0.5">
              <Text
                numberOfLines={2}
                ellipsizeMode="middle"
                className="font-medium text-[15px] leading-5 text-foreground"
              >
                {item.name}
              </Text>
              <Text className="font-sans text-[13px] text-muted-foreground">
                {item.pageCount} hal • {formatBytes(item.sizeBytes)}
              </Text>
            </View>

            <Pressable
              onPress={() => handleRemoveItem(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Hapus ${item.name} dari antrean`}
              hitSlop={4}
              className="h-12 w-12 shrink-0 items-center justify-center rounded-full"
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Ionicons name="trash-outline" size={22} color="#DC2626" />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center px-6 py-12">
            <View
              className="mb-4 h-16 w-16 items-center justify-center rounded-card bg-muted"
              importantForAccessibility="no-hide-descendants"
            >
              <Ionicons name="layers-outline" size={32} color="#4A6282" />
            </View>
            <Text className="text-center font-semibold text-[17px] text-foreground">
              Belum ada PDF dipilih
            </Text>
            <Text className="mt-1.5 text-center font-sans text-[14px] leading-5 text-muted-foreground">
              Pilih minimal 2 file PDF untuk digabungkan secara berurutan.
            </Text>
            <Button
              onPress={handleAddPdf}
              className="mt-6 min-h-[48px] rounded-control bg-accent px-6"
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <ButtonText className="font-semibold text-[15px] text-on-accent">
                Pilih PDF
              </ButtonText>
            </Button>
          </View>
        }
      />

      <View
        className="gap-2.5 border-t border-border bg-card px-4 pt-3"
        style={{ paddingBottom: getSafeBottomPadding(insets.bottom) }}
      >
        {queue.length > 0 ? (
          <Button
            variant="outline"
            onPress={handleAddPdf}
            isDisabled={isBusy}
            className="min-h-[48px] w-full rounded-control border-border bg-card"
          >
            <Ionicons name="add" size={20} color="#112D4E" />
            <ButtonText className="font-semibold text-[15px] text-foreground">
              Tambah PDF
            </ButtonText>
          </Button>
        ) : null}

        <Button
          onPress={handleMerge}
          isDisabled={!canMerge}
          style={{ opacity: 1 }}
          className={`min-h-[48px] w-full rounded-control ${canMerge ? 'bg-accent' : 'bg-muted'}`}
        >
          <ButtonText
            className={`font-semibold text-[15px] ${canMerge ? 'text-on-accent' : 'text-muted-foreground'}`}
          >
            Gabungkan PDF
          </ButtonText>
        </Button>
      </View>

      <LoadingOverlay visible={isBusy} message={busyMessage} />
    </SafeAreaView>
  );
}
