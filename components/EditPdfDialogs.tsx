import React, { useEffect, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button, ButtonText } from '@/components/ui/button';
import {
  FormControl,
  FormControlHelper,
  FormControlHelperText,
} from '@/components/ui/form-control';
import { Input, InputField } from '@/components/ui/input';
import { sanitizeBaseFileName, sanitizeFileName } from '@/lib/filename';

interface RenameFileDialogProps {
  isOpen: boolean;
  currentName: string;
  onClose: () => void;
  onConfirm: (nextFileName: string) => void;
}

export function RenameFileDialog({
  isOpen,
  currentName,
  onClose,
  onConfirm,
}: RenameFileDialogProps) {
  const [draft, setDraft] = useState(() => sanitizeBaseFileName(currentName));

  useEffect(() => {
    if (isOpen) {
      setDraft(sanitizeBaseFileName(currentName));
    }
  }, [isOpen, currentName]);

  const preview = sanitizeFileName(draft, currentName);

  const handleSubmit = () => {
    onConfirm(preview);
    onClose();
  };

  return (
    <AlertDialog isOpen={isOpen} onClose={onClose}>
      <AlertDialogBackdrop />
      <AlertDialogContent className="rounded-card border border-border bg-card p-5">
        <AlertDialogHeader>
          <Text className="font-semibold text-[18px] text-foreground">
            Ubah nama file
          </Text>
        </AlertDialogHeader>
        <AlertDialogBody className="py-3">
          <FormControl>
            <View className="min-h-[48px] flex-row items-center rounded-control border border-border bg-background pr-3">
              <Input
                variant="outline"
                size="lg"
                className="min-w-0 flex-1 border-0 bg-transparent"
              >
                <InputField
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Nama dokumen"
                  placeholderTextColor="#64748B"
                  autoFocus
                  selectTextOnFocus
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                  accessibilityLabel="Nama file PDF baru"
                  className="font-sans text-[16px] text-foreground"
                />
              </Input>
              <Text className="shrink-0 font-medium text-[14px] text-muted-foreground">
                .pdf
              </Text>
            </View>
            <FormControlHelper className="mt-2">
              <FormControlHelperText className="font-sans text-[12px] text-muted-foreground">
                Digunakan saat menyimpan: {preview}
              </FormControlHelperText>
            </FormControlHelper>
          </FormControl>
        </AlertDialogBody>
        <AlertDialogFooter className="mt-2 flex-row justify-end gap-3">
          <Button
            variant="outline"
            onPress={onClose}
            className="min-h-[48px] rounded-control border-border px-4"
          >
            <ButtonText className="font-medium text-[14px] text-foreground">
              Batal
            </ButtonText>
          </Button>
          <Button
            onPress={handleSubmit}
            className="min-h-[48px] rounded-control bg-accent px-4"
          >
            <ButtonText className="font-semibold text-[14px] text-on-accent">
              Terapkan
            </ButtonText>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface CameraPermissionDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CameraPermissionDialog({
  isOpen,
  onClose,
}: CameraPermissionDialogProps) {
  return (
    <AlertDialog isOpen={isOpen} onClose={onClose}>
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
            onPress={onClose}
            className="min-h-[48px] rounded-control border-border px-4"
          >
            <ButtonText className="font-medium text-[14px] text-foreground">
              Batal
            </ButtonText>
          </Button>
          <Button
            onPress={() => {
              onClose();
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
  );
}
