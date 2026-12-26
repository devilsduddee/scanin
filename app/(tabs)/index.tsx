import React, { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Button, ButtonText } from '@/components/ui/button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { ScaninLogo } from '@/components/ScaninLogo';
import { MAX_MB, MAX_PAGES, SOURCE_LABELS } from '@/lib/constants';
import { isAppError, toAppError } from '@/lib/errors';
import { formatBytes, formatShortDate } from '@/lib/filename';
import { listHistoryItems } from '@/services/historyService';
import { scanDocuments } from '@/services/scannerService';
import type { AppError, HistoryItemWithStatus } from '@/types/document';

export default function HomeScreen() {
  const router = useRouter();

  const [isScanning, setIsScanning] = useState(false);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [recentItems, setRecentItems] = useState<HistoryItemWithStatus[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listHistoryItems().then((items) => {
        if (active) setRecentItems(items.slice(0, 2));
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const handleScanPress = async () => {
    if (isScanning) return;
    setIsScanning(true);
    setError(null);

    try {
      const result = await scanDocuments({ maxPages: MAX_PAGES });
      if (result.status === 'success' && result.uris.length > 0) {
        router.push({
          pathname: '/scan-summary',
          params: { uris: JSON.stringify(result.uris) },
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
      setIsScanning(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      {/* Pinned Branded Header (selaras dengan tab Riwayat) */}
      <View className="flex-row items-center justify-between gap-3 border-b border-border bg-card px-4 py-3.5">
        <View className="flex-row items-center gap-3">
          <ScaninLogo size={40} variant="tile" />
          <View>
            <Text className="font-bold text-[22px] leading-7 tracking-tight text-foreground">
              Scanin
            </Text>
            <Text className="font-sans text-[13px] leading-4 text-muted-foreground">
              Dokumen rapi, tanpa iklan
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1 rounded-badge bg-muted px-2.5 py-1.5">
          <Ionicons name="lock-closed-outline" size={13} color="#112D4E" />
          <Text className="font-semibold text-[12px] text-foreground">
            Offline
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View className="mb-4">
            <ErrorBanner
              title={error.title}
              message={error.message}
              onDismiss={() => setError(null)}
            />
          </View>
        ) : null}

        {/* Hero Primary Action Card */}
        <Pressable
          onPress={handleScanPress}
          disabled={isScanning}
          accessibilityRole="button"
          accessibilityLabel="Scan Dokumen. Pindai dengan auto-crop dan filter kertas bersih."
          className="relative overflow-hidden rounded-card bg-primary p-5"
          style={({ pressed }) => ({
            opacity: isScanning ? 0.78 : pressed ? 0.94 : 1,
            transform: [{ scale: pressed ? 0.985 : 1 }],
          })}
        >
          <View
            className="pointer-events-none absolute -bottom-8 -right-6"
            importantForAccessibility="no-hide-descendants"
          >
            <ScaninLogo size={156} variant="watermark" color="#FFFFFF" />
          </View>

          <View className="gap-3.5">
            <View className="flex-row items-start justify-between">
              <View
                className="h-12 w-12 items-center justify-center rounded-control"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.14)' }}
                importantForAccessibility="no-hide-descendants"
              >
                <Ionicons name="camera-outline" size={26} color="#FFFFFF" />
              </View>
              <View
                className="rounded-badge px-2.5 py-1"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
              >
                <Text className="font-medium text-[12px] text-[#DBE2EF]">
                  Hingga {MAX_PAGES} hal
                </Text>
              </View>
            </View>

            <View className="max-w-[86%] gap-1">
              <Text className="font-bold text-[22px] leading-7 text-on-primary">
                Scan Dokumen
              </Text>
              <Text className="font-sans text-[14px] leading-5 text-[#DBE2EF]">
                Deteksi tepi otomatis, filter kertas bersih, langsung siap jadi PDF.
              </Text>
            </View>

            <View className="flex-row items-center pt-0.5">
              <View className="flex-row items-center gap-2 rounded-control bg-accent px-4 py-2.5">
                <Text className="font-semibold text-[14px] text-on-accent">
                  {isScanning ? 'Membuka kamera…' : 'Mulai Scan'}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </View>
            </View>
          </View>
        </Pressable>

        {/* Direct PDF Tools Bento Row */}
        <View className="mt-6">
          <View className="mb-2.5 flex-row items-center justify-between px-0.5">
            <Text className="font-semibold text-[15px] text-foreground">
              Kelola PDF
            </Text>
            <Text className="font-sans text-[12px] text-muted-foreground">
              File asli aman
            </Text>
          </View>

          <View className="flex-row gap-3">
            <Pressable
              onPress={() => router.push('/merge-pdf')}
              accessibilityRole="button"
              accessibilityLabel="Gabung PDF. Satukan beberapa file PDF berurutan."
              className="min-h-[136px] flex-1 justify-between rounded-card border border-border bg-card p-4"
              style={({ pressed }) => ({
                opacity: pressed ? 0.86 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              })}
            >
              <View className="flex-row items-center justify-between">
                <View
                  className="h-11 w-11 items-center justify-center rounded-control bg-muted"
                  importantForAccessibility="no-hide-descendants"
                >
                  <Ionicons name="layers-outline" size={22} color="#112D4E" />
                </View>
                <Ionicons name="chevron-forward" size={18} color="#4A6282" />
              </View>

              <View className="mt-3 gap-1">
                <Text className="font-semibold text-[16px] leading-5 text-foreground">
                  Gabung PDF
                </Text>
                <Text className="font-sans text-[13px] leading-4 text-muted-foreground">
                  Satukan 2+ berkas berurutan
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.push('/delete-pages')}
              accessibilityRole="button"
              accessibilityLabel="Hapus Halaman PDF. Buang halaman yang tidak diperlukan."
              className="min-h-[136px] flex-1 justify-between rounded-card border border-border bg-card p-4"
              style={({ pressed }) => ({
                opacity: pressed ? 0.86 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              })}
            >
              <View className="flex-row items-center justify-between">
                <View
                  className="h-11 w-11 items-center justify-center rounded-control bg-muted"
                  importantForAccessibility="no-hide-descendants"
                >
                  <Ionicons name="trash-outline" size={22} color="#112D4E" />
                </View>
                <Ionicons name="chevron-forward" size={18} color="#4A6282" />
              </View>

              <View className="mt-3 gap-1">
                <Text className="font-semibold text-[16px] leading-5 text-foreground">
                  Hapus Halaman
                </Text>
                <Text className="font-sans text-[13px] leading-4 text-muted-foreground">
                  Buang halaman tak perlu
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Real Recent Files OR Quiet Spec Strip */}
        {recentItems.length > 0 ? (
          <View className="mt-6">
            <View className="mb-2.5 flex-row items-center justify-between px-0.5">
              <Text className="font-semibold text-[15px] text-foreground">
                Terakhir Diproses
              </Text>
              <Pressable
                onPress={() => router.navigate('/history')}
                accessibilityRole="button"
                accessibilityLabel="Lihat semua riwayat"
                hitSlop={8}
                className="min-h-[36px] justify-center"
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <Text className="font-semibold text-[13px] text-accent">
                  Lihat semua
                </Text>
              </Pressable>
            </View>

            <View className="gap-2.5">
              {recentItems.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => router.navigate('/history')}
                  accessibilityRole="button"
                  accessibilityLabel={`Buka riwayat ${item.fileName}`}
                  className="flex-row items-center gap-3 rounded-card border border-border bg-card px-3.5 py-3"
                  style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
                >
                  <View className="h-10 w-10 items-center justify-center rounded-control bg-muted">
                    <Ionicons name="document-text-outline" size={20} color="#112D4E" />
                  </View>
                  <View className="min-w-0 flex-1 gap-0.5">
                    <Text
                      numberOfLines={1}
                      className="font-medium text-[14px] text-foreground"
                    >
                      {item.fileName}
                    </Text>
                    <Text className="font-sans text-[12px] text-muted-foreground">
                      {item.pageCount} hal • {formatBytes(item.sizeBytes)} •{' '}
                      {formatShortDate(item.createdAt)}
                    </Text>
                  </View>
                  <Badge className="rounded-badge bg-muted px-2 py-0.5">
                    <BadgeText className="normal-case font-semibold text-[12px] text-foreground">
                      {SOURCE_LABELS[item.sourceType]}
                    </BadgeText>
                  </Badge>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <View className="mt-6 rounded-card border border-border bg-card p-4">
            <Text className="mb-3 font-semibold text-[14px] text-foreground">
              Batas & Jaminan Lokal
            </Text>
            <View className="flex-row gap-2">
              <View className="min-w-0 flex-1 rounded-control bg-muted px-2.5 py-2.5">
                <Text numberOfLines={1} className="font-bold text-[15px] text-foreground">
                  {MAX_PAGES} hal
                </Text>
                <Text numberOfLines={1} className="font-sans text-[12px] text-muted-foreground">
                  per proses
                </Text>
              </View>
              <View className="min-w-0 flex-1 rounded-control bg-muted px-2.5 py-2.5">
                <Text numberOfLines={1} className="font-bold text-[15px] text-foreground">
                  {MAX_MB} MB
                </Text>
                <Text numberOfLines={1} className="font-sans text-[12px] text-muted-foreground">
                  batas aman
                </Text>
              </View>
              <View className="min-w-0 flex-1 rounded-control bg-muted px-2.5 py-2.5">
                <Text numberOfLines={1} className="font-bold text-[15px] text-foreground">
                  0 iklan
                </Text>
                <Text numberOfLines={1} className="font-sans text-[12px] text-muted-foreground">
                  tanpa akun
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Quiet Brand Footer */}
        <View className="mt-auto flex-row items-center justify-center gap-2 pt-6">
          <ScaninLogo size={15} variant="mono" color="#4A6282" />
          <Text className="font-sans text-[12px] text-muted-foreground">
            Scanin • 100% offline • Tanpa watermark
          </Text>
        </View>
      </ScrollView>

      <AlertDialog
        isOpen={permissionDialogOpen}
        onClose={() => setPermissionDialogOpen(false)}
      >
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
