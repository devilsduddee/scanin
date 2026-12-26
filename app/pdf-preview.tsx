import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, ButtonText } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Toast, ToastTitle, useToast } from '@/components/ui/toast';
import { ErrorBanner } from '@/components/ErrorBanner';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { toAppError } from '@/lib/errors';
import { formatBytes } from '@/lib/filename';
import { getSafeBottomPadding } from '@/lib/layout';
import { downloadToUserFolder, sharePdf } from '@/services/fileService';
import { generatePageThumbnail } from '@/services/pdfService';
import type { AppError, ThumbnailStatus } from '@/types/document';

interface PreviewPage {
  pageIndex: number;
  pageNumber: number;
  uri?: string;
  status: ThumbnailStatus;
}

export default function PdfPreviewScreen() {
  const params = useLocalSearchParams<{
    uri?: string;
    name?: string;
    pageCount?: string;
    sizeBytes?: string;
    sourceType?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { width: screenWidth } = useWindowDimensions();

  const pdfUri = typeof params.uri === 'string' ? params.uri : '';
  const pdfName = typeof params.name === 'string' && params.name.length > 0 ? params.name : 'dokumen.pdf';
  const totalPages = Math.max(1, Number(params.pageCount ?? 1) || 1);
  const sizeBytes = Math.max(0, Number(params.sizeBytes ?? 0) || 0);

  const pageWidth = Math.max(240, screenWidth - 32);
  const pageHeight = Math.round(pageWidth * 1.41);

  const [pages, setPages] = useState<PreviewPage[]>(() =>
    Array.from({ length: totalPages }, (_, i) => ({
      pageIndex: i,
      pageNumber: i + 1,
      status: 'idle',
    }))
  );
  const [error, setError] = useState<AppError | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [busyMessage, setBusyMessage] = useState('');
  const renderTokenRef = useRef(0);

  useEffect(() => {
    if (!pdfUri) return;
    const token = renderTokenRef.current + 1;
    renderTokenRef.current = token;

    const loadAll = async () => {
      for (let i = 0; i < totalPages; i += 1) {
        if (renderTokenRef.current !== token) return;
        setPages((prev) =>
          prev.map((p) => (p.pageIndex === i ? { ...p, status: 'loading' } : p))
        );
        try {
          const thumb = await generatePageThumbnail(pdfUri, i, {
            quality: 80,
            maxWidth: 1000,
            maxHeight: 1420,
          });
          if (renderTokenRef.current !== token) return;
          setPages((prev) =>
            prev.map((p) =>
              p.pageIndex === i ? { ...p, uri: thumb.uri, status: 'ready' } : p
            )
          );
        } catch {
          if (renderTokenRef.current !== token) return;
          setPages((prev) =>
            prev.map((p) => (p.pageIndex === i ? { ...p, status: 'error' } : p))
          );
        }
      }
    };

    void loadAll();
    return () => {
      renderTokenRef.current += 1;
    };
  }, [pdfUri, totalPages]);

  const showToast = (message: string) => {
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

  const handleShare = async () => {
    if (!pdfUri || isBusy) return;
    setError(null);
    try {
      await sharePdf(pdfUri);
    } catch (err) {
      setError(toAppError(err, 'EXPORT_FAILED'));
    }
  };

  const handleDownload = async () => {
    if (!pdfUri || isBusy) return;
    setIsBusy(true);
    setBusyMessage('Menyimpan PDF ke folder pilihan…');
    setError(null);
    try {
      const result = await downloadToUserFolder(pdfUri, pdfName);
      if (result.saved) {
        showToast(`Tersimpan: ${result.fileName}`);
      }
    } catch (err) {
      setError(toAppError(err, 'EXPORT_FAILED'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleEditPages = () => {
    router.push({
      pathname: '/delete-pages',
      params: {
        initialUri: pdfUri,
        initialName: pdfName,
        initialSizeBytes: String(sizeBytes),
        sourceType: typeof params.sourceType === 'string' ? params.sourceType : undefined,
      },
    });
  };

  const handleMergeMore = () => {
    router.push({
      pathname: '/merge-pdf',
      params: {
        initialUri: pdfUri,
        initialName: pdfName,
        initialSizeBytes: String(sizeBytes),
      },
    });
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="min-h-[56px] flex-row items-center justify-between border-b border-border bg-card px-2 py-2">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          className="h-12 w-12 items-center justify-center rounded-full"
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="arrow-back" size={24} color="#112D4E" />
        </Pressable>

        <View className="flex-1 px-1">
          <Text
            numberOfLines={1}
            className="font-semibold text-[16px] leading-5 text-foreground"
          >
            {pdfName}
          </Text>
          <Text className="font-sans text-[12px] text-muted-foreground">
            {totalPages} hal • {formatBytes(sizeBytes)}
          </Text>
        </View>

        <Pressable
          onPress={handleShare}
          accessibilityRole="button"
          accessibilityLabel="Bagikan PDF"
          className="h-12 w-12 items-center justify-center rounded-full"
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="share-social-outline" size={22} color="#3F72AF" />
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
        keyExtractor={(item) => String(item.pageIndex)}
        removeClippedSubviews={false}
        initialNumToRender={3}
        windowSize={5}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 20,
        }}
        ItemSeparatorComponent={() => <View className="h-4" />}
        renderItem={({ item }) => (
          <View
            style={{ width: pageWidth }}
            className="overflow-hidden rounded-card border border-border bg-card"
          >
            <View
              style={{
                height: pageHeight,
                width: '100%',
                backgroundColor: item.uri && item.status === 'ready' ? '#FFFFFF' : '#DBE2EF',
              }}
              className="items-center justify-center"
            >
              {item.uri && item.status === 'ready' ? (
                <Image
                  source={{ uri: item.uri }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="contain"
                />
              ) : item.status === 'loading' ? (
                <Spinner size="large" color="#112D4E" />
              ) : (
                <View className="items-center gap-2 px-4">
                  <Ionicons name="document-text-outline" size={34} color="#4A6282" />
                  <Text className="font-medium text-[13px] text-muted-foreground">
                    Pratinjau halaman {item.pageNumber} belum tersedia
                  </Text>
                </View>
              )}
            </View>
            <View className="flex-row items-center justify-between border-t border-border px-3.5 py-2">
              <Text className="font-medium text-[12px] text-foreground">
                Halaman {item.pageNumber} dari {totalPages}
              </Text>
            </View>
          </View>
        )}
      />

      <View
        className="flex-row gap-2 border-t border-border bg-card px-4 pt-3"
        style={{ paddingBottom: getSafeBottomPadding(insets.bottom) }}
      >
        <Button
          variant="outline"
          onPress={handleEditPages}
          isDisabled={isBusy}
          className="min-h-[48px] min-w-0 flex-1 rounded-control border-border bg-card px-2"
        >
          <ButtonText
            numberOfLines={1}
            adjustsFontSizeToFit
            className="font-semibold text-[13px] text-foreground"
          >
            Edit Lagi
          </ButtonText>
        </Button>

        <Button
          variant="outline"
          onPress={handleMergeMore}
          isDisabled={isBusy}
          className="min-h-[48px] min-w-0 flex-1 rounded-control border-border bg-card px-2"
        >
          <ButtonText
            numberOfLines={1}
            adjustsFontSizeToFit
            className="font-semibold text-[13px] text-foreground"
          >
            Gabung
          </ButtonText>
        </Button>

        <Button
          onPress={handleDownload}
          isDisabled={isBusy}
          className="min-h-[48px] min-w-0 flex-1 rounded-control bg-accent px-2"
        >
          <ButtonText
            numberOfLines={1}
            adjustsFontSizeToFit
            className="font-semibold text-[13px] text-on-accent"
          >
            Download
          </ButtonText>
        </Button>
      </View>

      <LoadingOverlay visible={isBusy} message={busyMessage} />
    </SafeAreaView>
  );
}
