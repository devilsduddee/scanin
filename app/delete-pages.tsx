import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, ButtonText } from '@/components/ui/button';
import { Toast, ToastTitle, useToast } from '@/components/ui/toast';
import {
  AddContentCard,
  DeletePagesFooter,
  DeletePagesHeader,
  type EditAddMode,
} from '@/components/EditPdfControls';
import { CameraPermissionDialog, RenameFileDialog } from '@/components/EditPdfDialogs';
import { ErrorBanner } from '@/components/ErrorBanner';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { PageThumbnailCard } from '@/components/PageThumbnailCard';
import { MAX_PAGES } from '@/lib/constants';
import { createAppError, isAppError, toAppError } from '@/lib/errors';
import { stripPdfExtension } from '@/lib/filename';
import { pickPdfFiles } from '@/services/fileService';
import {
  appendScannedImagesToPdf,
  deletePdfPages,
  generatePageThumbnail,
  inspectPdf,
  mergePdfs,
} from '@/services/pdfService';
import { scanDocuments } from '@/services/scannerService';
import type {
  AppError,
  ExportResult,
  PageThumbnail,
  PdfFileItem,
  SourceType,
} from '@/types/document';

type GridItem =
  | { kind: 'page'; page: PageThumbnail }
  | { kind: 'add-content' };

export default function DeletePagesScreen() {
  const params = useLocalSearchParams<{
    initialUri?: string;
    initialName?: string;
    initialSizeBytes?: string;
    sourceType?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { width: screenWidth } = useWindowDimensions();

  const isEditMode = typeof params.initialUri === 'string' && params.initialUri.length > 0;
  const addMode: EditAddMode = !isEditMode
    ? null
    : params.sourceType === 'scan'
      ? 'scan'
      : params.sourceType === 'merge'
        ? 'merge'
        : null;
  const outputSource: SourceType =
    addMode === 'scan' ? 'scan' : addMode === 'merge' ? 'merge' : 'delete';

  const cardWidth = Math.floor((screenWidth - 16 * 2 - 12) / 2);
  const imageHeight = Math.round(cardWidth * 1.38);

  const [pdfItem, setPdfItem] = useState<PdfFileItem | null>(null);
  const [documentName, setDocumentName] = useState('dokumen.pdf');
  const [pages, setPages] = useState<PageThumbnail[]>([]);
  const [hasAppendedPages, setHasAppendedPages] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [busyMessage, setBusyMessage] = useState('');
  const renderTokenRef = useRef(0);
  const preloadedUriRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      renderTokenRef.current += 1;
    };
  }, []);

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

  const loadThumbnailsRange = useCallback(
    async (uri: string, startIndex: number, endExclusive: number, token: number) => {
      for (let i = startIndex; i < endExclusive; i += 1) {
        if (renderTokenRef.current !== token) return;
        setPages((prev) =>
          prev.map((page) =>
            page.pageIndex === i ? { ...page, status: 'loading' } : page
          )
        );
        try {
          const thumb = await generatePageThumbnail(uri, i);
          if (renderTokenRef.current !== token) return;
          setPages((prev) =>
            prev.map((page) =>
              page.pageIndex === i
                ? { ...page, thumbnailUri: thumb.uri, status: 'ready' }
                : page
            )
          );
        } catch {
          if (renderTokenRef.current !== token) return;
          setPages((prev) =>
            prev.map((page) =>
              page.pageIndex === i ? { ...page, status: 'error' } : page
            )
          );
        }
      }
    },
    []
  );

  const loadPdfFromSource = useCallback(
    async (uri: string, name: string, sizeBytes: number) => {
      setIsBusy(true);
      setBusyMessage('Memeriksa file PDF…');
      setError(null);
      try {
        const item = await inspectPdf(uri, name, sizeBytes);
        const token = renderTokenRef.current + 1;
        renderTokenRef.current = token;
        setPdfItem(item);
        setDocumentName(item.name);
        setHasAppendedPages(false);
        setPages(
          Array.from({ length: item.pageCount }, (_, i) => ({
            pageIndex: i,
            pageNumber: i + 1,
            isMarkedForDelete: false,
            status: 'idle',
          }))
        );
        setIsBusy(false);
        void loadThumbnailsRange(item.uri, 0, item.pageCount, token);
      } catch (err) {
        setError(toAppError(err, 'PDF_CORRUPTED'));
        setIsBusy(false);
      }
    },
    [loadThumbnailsRange]
  );

  useEffect(() => {
    const initialUri = typeof params.initialUri === 'string' ? params.initialUri : '';
    if (!initialUri || preloadedUriRef.current === initialUri) return;
    preloadedUriRef.current = initialUri;
    const initialName = typeof params.initialName === 'string' ? params.initialName : 'dokumen.pdf';
    const initialSize = Number(params.initialSizeBytes ?? 0) || 0;
    void loadPdfFromSource(initialUri, initialName, initialSize);
  }, [params.initialUri, params.initialName, params.initialSizeBytes, loadPdfFromSource]);

  const applyAppendedResult = (
    current: PdfFileItem,
    result: ExportResult,
    addedCount: number
  ) => {
    const prevCount = current.pageCount;
    const updatedItem: PdfFileItem = {
      ...current,
      uri: result.uri,
      name: documentName,
      sizeBytes: result.sizeBytes,
      pageCount: result.pageCount,
    };
    const token = renderTokenRef.current + 1;
    renderTokenRef.current = token;
    setPdfItem(updatedItem);
    setHasAppendedPages(true);
    setPages((prev) => [
      ...prev,
      ...Array.from({ length: result.pageCount - prevCount }, (_, offset) => ({
        pageIndex: prevCount + offset,
        pageNumber: prevCount + offset + 1,
        isMarkedForDelete: false,
        status: 'idle' as const,
      })),
    ]);
    setIsBusy(false);
    showToast(`${addedCount} halaman ditambahkan`);
    void loadThumbnailsRange(updatedItem.uri, prevCount, updatedItem.pageCount, token);
  };

  const handlePickPdf = async () => {
    if (isBusy) return;
    setError(null);
    try {
      const picked = await pickPdfFiles(false);
      if (picked.length === 0) return;
      await loadPdfFromSource(picked[0].uri, picked[0].name, picked[0].sizeBytes);
    } catch (err) {
      setError(toAppError(err, 'PDF_CORRUPTED'));
    }
  };

  const handleAddContent = async () => {
    if (!pdfItem || !addMode || isBusy) return;
    const remainingSlots = MAX_PAGES - pages.length;
    if (remainingSlots <= 0) {
      setError(createAppError('PAGE_LIMIT_EXCEEDED'));
      return;
    }

    setError(null);
    const baseName = stripPdfExtension(documentName);

    if (addMode === 'scan') {
      try {
        const scanRes = await scanDocuments({ maxPages: remainingSlots });
        if (scanRes.status !== 'success' || scanRes.uris.length === 0) return;
        setIsBusy(true);
        setBusyMessage('Menambahkan halaman scan…');
        const result = await appendScannedImagesToPdf(pdfItem, scanRes.uris, baseName);
        applyAppendedResult(pdfItem, result, scanRes.uris.length);
      } catch (err) {
        const appErr = isAppError(err) ? err : toAppError(err, 'SCAN_FAILED');
        if (appErr.code === 'CAMERA_PERMISSION_DENIED') {
          setPermissionDialogOpen(true);
        } else {
          setError(appErr);
        }
        setIsBusy(false);
      }
      return;
    }

    try {
      const picked = await pickPdfFiles(true);
      if (picked.length === 0) return;
      setIsBusy(true);
      setBusyMessage('Memeriksa & menambahkan PDF…');
      const inspected: PdfFileItem[] = [];
      let addedPages = 0;
      for (const file of picked) {
        const item = await inspectPdf(file.uri, file.name, file.sizeBytes);
        addedPages += item.pageCount;
        if (pdfItem.pageCount + addedPages > MAX_PAGES) {
          throw createAppError('PAGE_LIMIT_EXCEEDED');
        }
        inspected.push(item);
      }
      const result = await mergePdfs([pdfItem, ...inspected], baseName);
      applyAppendedResult(pdfItem, result, addedPages);
    } catch (err) {
      setError(toAppError(err, 'PDF_CORRUPTED'));
      setIsBusy(false);
    }
  };

  const { deletedCount, remainingCount } = useMemo(() => {
    const deleted = pages.filter((p) => p.isMarkedForDelete).length;
    return { deletedCount: deleted, remainingCount: pages.length - deleted };
  }, [pages]);

  const remainingSlots = Math.max(0, MAX_PAGES - pages.length);

  const gridData = useMemo<GridItem[]>(() => {
    const items: GridItem[] = pages.map((page) => ({ kind: 'page', page }));
    if (pdfItem && addMode && remainingSlots > 0) {
      items.push({ kind: 'add-content' });
    }
    return items;
  }, [pages, pdfItem, addMode, remainingSlots]);

  const handleTogglePage = (pageIndex: number) => {
    setPages((prev) =>
      prev.map((p) =>
        p.pageIndex === pageIndex
          ? { ...p, isMarkedForDelete: !p.isMarkedForDelete }
          : p
      )
    );
  };

  const handleResetMarks = () => {
    setPages((prev) => prev.map((p) => ({ ...p, isMarkedForDelete: false })));
  };

  const canSave = pdfItem !== null && remainingCount >= 1 && !isBusy;

  const handleSaveNewPdf = async () => {
    if (!pdfItem || !canSave) return;
    const removedIndices = pages
      .filter((p) => p.isMarkedForDelete)
      .map((p) => p.pageIndex);
    const baseName = stripPdfExtension(documentName);

    if (hasAppendedPages && removedIndices.length === 0) {
      router.replace({
        pathname: '/export',
        params: {
          uri: pdfItem.uri,
          defaultName: baseName,
          pageCount: String(pdfItem.pageCount),
          sizeBytes: String(pdfItem.sizeBytes),
          source: outputSource,
        },
      });
      return;
    }

    setIsBusy(true);
    setBusyMessage('Menyusun PDF baru… Mohon tunggu sebentar.');
    setError(null);
    try {
      const result = await deletePdfPages(
        pdfItem,
        removedIndices,
        isEditMode ? baseName : undefined
      );
      router.replace({
        pathname: '/export',
        params: {
          uri: result.uri,
          defaultName: isEditMode ? baseName : result.defaultName,
          pageCount: String(result.pageCount),
          sizeBytes: String(result.sizeBytes),
          source: outputSource,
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
      <DeletePagesHeader
        hasPdf={pdfItem !== null}
        isEditMode={isEditMode}
        documentName={documentName}
        isBusy={isBusy}
        onBack={() => router.back()}
        onRename={() => setRenameOpen(true)}
        onPickAnother={handlePickPdf}
      />

      <View className="gap-2.5 px-4 pt-3">
        {pdfItem ? (
          <View className="flex-row items-center justify-between gap-2 rounded-control border border-border bg-muted px-3.5 py-2.5">
            <Text className="flex-1 font-medium text-[13px] leading-5 text-foreground">
              {deletedCount > 0
                ? `${deletedCount} ditandai hapus • Sisa ${remainingCount} hal`
                : `Ketuk halaman untuk hapus • Sisa ${remainingCount} hal`}
            </Text>
            {deletedCount > 0 ? (
              <Pressable
                onPress={handleResetMarks}
                accessibilityRole="button"
                accessibilityLabel="Batalkan semua tanda hapus"
                hitSlop={8}
                className="min-h-[36px] justify-center rounded-control px-2"
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <Text className="font-semibold text-[13px] text-foreground">
                  Batal
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {remainingCount === 0 && pdfItem ? (
          <ErrorBanner
            variant="error"
            message="Minimal 1 halaman harus tersisa untuk menyimpan PDF."
          />
        ) : null}

        {error ? (
          <ErrorBanner
            title={error.title}
            message={error.message}
            onDismiss={() => setError(null)}
          />
        ) : null}
      </View>

      <FlatList
        style={{ flex: 1 }}
        data={gridData}
        keyExtractor={(item) =>
          item.kind === 'add-content' ? 'add-content-card' : String(item.page.pageIndex)
        }
        numColumns={2}
        removeClippedSubviews={false}
        initialNumToRender={8}
        windowSize={7}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 14,
          paddingBottom: 20,
          flexGrow: 1,
        }}
        columnWrapperStyle={{ gap: 12, marginBottom: 12 }}
        renderItem={({ item }) =>
          item.kind === 'add-content' && addMode ? (
            <AddContentCard
              mode={addMode}
              width={cardWidth}
              imageHeight={imageHeight}
              remainingSlots={remainingSlots}
              disabled={isBusy}
              onPress={handleAddContent}
            />
          ) : item.kind === 'page' ? (
            <PageThumbnailCard
              pageNumber={item.page.pageNumber}
              imageUri={item.page.thumbnailUri}
              status={item.page.status}
              isMarkedForDelete={item.page.isMarkedForDelete}
              width={cardWidth}
              imageHeight={imageHeight}
              onPress={() => handleTogglePage(item.page.pageIndex)}
            />
          ) : null
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center px-6 py-14">
            <View
              className="mb-4 h-16 w-16 items-center justify-center rounded-card bg-muted"
              importantForAccessibility="no-hide-descendants"
            >
              <Ionicons name="trash-outline" size={32} color="#4A6282" />
            </View>
            <Text className="text-center font-semibold text-[17px] text-foreground">
              Pilih PDF untuk dirapikan
            </Text>
            <Text className="mt-1.5 text-center font-sans text-[14px] leading-5 text-muted-foreground">
              Tandai halaman yang tidak diperlukan. File asli tidak akan berubah.
            </Text>
            <Button
              onPress={handlePickPdf}
              className="mt-6 min-h-[48px] rounded-control bg-accent px-6"
            >
              <ButtonText className="font-semibold text-[15px] text-on-accent">
                Pilih PDF
              </ButtonText>
            </Button>
          </View>
        }
      />

      {pdfItem ? (
        <DeletePagesFooter
          addMode={addMode}
          remainingSlots={remainingSlots}
          remainingCount={remainingCount}
          isBusy={isBusy}
          canSave={canSave}
          bottomInset={insets.bottom}
          onAddContent={handleAddContent}
          onSave={handleSaveNewPdf}
        />
      ) : null}

      <RenameFileDialog
        isOpen={renameOpen}
        currentName={documentName}
        onClose={() => setRenameOpen(false)}
        onConfirm={(nextName) => {
          setDocumentName(nextName);
          showToast(`Nama diubah ke ${nextName}`);
        }}
      />

      <CameraPermissionDialog
        isOpen={permissionDialogOpen}
        onClose={() => setPermissionDialogOpen(false)}
      />

      <LoadingOverlay visible={isBusy} message={busyMessage} />
    </SafeAreaView>
  );
}
