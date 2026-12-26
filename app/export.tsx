import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, ButtonText } from '@/components/ui/button';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlHelper,
  FormControlHelperText,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Input, InputField } from '@/components/ui/input';
import { Toast, ToastTitle, useToast } from '@/components/ui/toast';
import { ErrorBanner } from '@/components/ErrorBanner';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { ScaninLogo } from '@/components/ScaninLogo';
import { toAppError } from '@/lib/errors';
import {
  buildDefaultFileName,
  formatBytes,
  sanitizeBaseFileName,
  sanitizeFileName,
} from '@/lib/filename';
import { getSafeBottomPadding } from '@/lib/layout';
import { downloadToUserFolder, saveToDevice, sharePdf } from '@/services/fileService';
import { addHistoryItem } from '@/services/historyService';
import type { AppError, SourceType } from '@/types/document';

const ILLEGAL_CHAR_TEST = /[\\/:*?"<>|]/;

function parseSource(raw?: string): SourceType {
  if (raw === 'merge' || raw === 'delete') return raw;
  return 'scan';
}

export default function ExportScreen() {
  const params = useLocalSearchParams<{
    uri?: string;
    defaultName?: string;
    pageCount?: string;
    sizeBytes?: string;
    source?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const source = parseSource(params.source);
  const tempUri = typeof params.uri === 'string' ? params.uri : '';
  const fallbackBase =
    typeof params.defaultName === 'string' && params.defaultName.trim().length > 0
      ? sanitizeBaseFileName(params.defaultName)
      : buildDefaultFileName(source);
  const pageCount = Math.max(0, Number(params.pageCount ?? 0) || 0);
  const initialSizeBytes = Math.max(0, Number(params.sizeBytes ?? 0) || 0);

  const [fileNameInput, setFileNameInput] = useState(fallbackBase);
  const [savedUri, setSavedUri] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);
  const [sizeBytes, setSizeBytes] = useState(initialSizeBytes);
  const [isBusy, setIsBusy] = useState(false);
  const [busyMessage, setBusyMessage] = useState('Menyimpan PDF…');
  const [error, setError] = useState<AppError | null>(null);

  const hasIllegalChars = ILLEGAL_CHAR_TEST.test(fileNameInput);
  const sanitizedPreview = useMemo(
    () => sanitizeFileName(fileNameInput, fallbackBase),
    [fileNameInput, fallbackBase]
  );
  const isNameChangedAfterSave = savedName !== null && sanitizedPreview !== savedName;

  const ensureSaved = async (): Promise<{ uri: string; name: string }> => {
    if (savedUri && savedName && !isNameChangedAfterSave) {
      return { uri: savedUri, name: savedName };
    }

    const result = saveToDevice(tempUri, fileNameInput || fallbackBase);
    setSavedUri(result.savedUri);
    setSavedName(result.sanitizedName);
    setSizeBytes(result.sizeBytes);

    try {
      await addHistoryItem({
        uri: result.savedUri,
        defaultName: fallbackBase,
        sanitizedName: result.sanitizedName,
        pageCount: Math.max(1, pageCount),
        sizeBytes: result.sizeBytes,
        source,
      });
    } catch (historyErr) {
      console.warn('[export] Riwayat gagal dicatat:', historyErr);
    }

    return { uri: result.savedUri, name: result.sanitizedName };
  };

  const showSuccessToast = (message: string) => {
    toast.show({
      placement: 'top',
      duration: 2600,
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

  const handleSave = async () => {
    if (isBusy || !tempUri) return;
    setIsBusy(true);
    setBusyMessage('Menyiapkan folder penyimpanan…');
    setError(null);

    try {
      // Simpan salinan internal agar selalu muncul & bisa diedit ulang di tab Riwayat
      const saved = await ensureSaved();
      const exported = await downloadToUserFolder(saved.uri, saved.name);
      if (exported.saved) {
        showSuccessToast(`Tersimpan di folder pilihan: ${exported.fileName}`);
      }
    } catch (err) {
      setError(toAppError(err, 'EXPORT_FAILED'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleShare = async () => {
    if (isBusy || !tempUri) return;
    setIsBusy(true);
    setBusyMessage('Menyiapkan lembar berbagi…');
    setError(null);

    try {
      const saved = await ensureSaved();
      await sharePdf(saved.uri);
    } catch (err) {
      setError(toAppError(err, 'EXPORT_FAILED'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleBackHome = () => {
    if (router.canDismiss()) {
      router.dismissAll();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 16,
            paddingTop: 28,
            paddingBottom: getSafeBottomPadding(insets.bottom),
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="items-center">
            <View className="relative mb-4">
              <ScaninLogo size={68} variant="tile" />
              <View
                className="absolute -bottom-1.5 -right-1.5 h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-success"
                importantForAccessibility="no-hide-descendants"
              >
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              </View>
            </View>

            <Text className="text-center font-bold text-[22px] leading-7 text-foreground">
              PDF Siap Digunakan
            </Text>
            <Text className="mt-1.5 text-center font-sans text-[14px] leading-5 text-muted-foreground">
              {pageCount} halaman • {formatBytes(sizeBytes)} • Tanpa watermark
            </Text>
          </View>

          {error ? (
            <View className="mt-6">
              <ErrorBanner
                title={error.title}
                message={error.message}
                onDismiss={() => setError(null)}
              />
            </View>
          ) : null}

          <View className="mt-8 rounded-card border border-border bg-card p-4">
            <FormControl isInvalid={hasIllegalChars}>
              <FormControlLabel className="mb-1.5">
                <FormControlLabelText className="font-semibold text-[14px] text-foreground">
                  Nama file
                </FormControlLabelText>
              </FormControlLabel>

              <View className="min-h-[48px] flex-row items-center rounded-control border border-border bg-background pr-3">
                <Input
                  variant="outline"
                  size="lg"
                  className="min-w-0 flex-1 border-0 bg-transparent"
                >
                  <InputField
                    value={fileNameInput}
                    onChangeText={setFileNameInput}
                    placeholder={fallbackBase}
                    placeholderTextColor="#64748B"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    accessibilityLabel="Nama file PDF"
                    className="font-sans text-[16px] text-foreground"
                  />
                </Input>
                <Text className="shrink-0 font-medium text-[15px] text-muted-foreground">
                  .pdf
                </Text>
              </View>

              {hasIllegalChars ? (
                <FormControlError className="mt-1.5">
                  <FormControlErrorText className="font-sans text-[13px] text-destructive">
                    Karakter khusus akan diganti otomatis menjadi garis bawah (_).
                  </FormControlErrorText>
                </FormControlError>
              ) : (
                <FormControlHelper className="mt-1.5">
                  <FormControlHelperText className="font-sans text-[12px] text-muted-foreground">
                    Disimpan sebagai: {sanitizedPreview}
                  </FormControlHelperText>
                </FormControlHelper>
              )}
            </FormControl>
          </View>

          <View className="mt-6 gap-3">
            <Button
              onPress={handleShare}
              isDisabled={isBusy || !tempUri}
              className="min-h-[48px] w-full rounded-control bg-accent"
            >
              <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
              <ButtonText className="font-semibold text-[15px] text-on-accent">
                Bagikan PDF
              </ButtonText>
            </Button>

            <Button
              variant="outline"
              onPress={handleSave}
              isDisabled={isBusy || !tempUri}
              className="min-h-[48px] w-full rounded-control border-border bg-card"
            >
              <Ionicons name="folder-open-outline" size={20} color="#112D4E" />
              <ButtonText className="font-semibold text-[15px] text-foreground">
                Pilih Folder & Simpan
              </ButtonText>
            </Button>

            <Text className="text-center font-sans text-[12px] text-muted-foreground">
              Salinan otomatis tercatat di tab Riwayat agar mudah dibuka ulang.
            </Text>

            <Button
              variant="link"
              onPress={handleBackHome}
              className="min-h-[48px] w-full"
            >
              <ButtonText className="font-medium text-[15px] text-muted-foreground">
                Kembali ke Beranda
              </ButtonText>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <LoadingOverlay visible={isBusy} message={busyMessage} />
    </SafeAreaView>
  );
}
