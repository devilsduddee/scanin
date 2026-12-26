import React from 'react';
import { Modal, Text, View } from 'react-native';
import { Spinner } from '@/components/ui/spinner';

interface LoadingOverlayProps {
  visible: boolean;
  message: string;
}

export function LoadingOverlay({ visible, message }: LoadingOverlayProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        // Non-dismissible agar proses tulis/merge PDF tidak terpotong di tengah jalan
      }}
    >
      <View
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: 'rgba(17, 45, 78, 0.45)' }}
      >
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={message}
          className="w-full max-w-[300px] items-center gap-4 rounded-card border border-border bg-card px-6 py-7"
        >
          <Spinner size="large" color="#3F72AF" />
          <Text className="text-center font-medium text-[15px] leading-6 text-foreground">
            {message}
          </Text>
        </View>
      </View>
    </Modal>
  );
}
