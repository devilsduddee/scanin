import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface ScaninLogoProps {
  size?: number;
  variant?: 'color' | 'tile' | 'mono' | 'watermark';
  color?: string;
}

export function ScaninLogo({
  size = 28,
  variant = 'color',
  color = '#112D4E',
}: ScaninLogoProps) {
  if (variant === 'tile') {
    const iconSize = Math.round(size * 0.68);
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          backgroundColor: '#112D4E',
        }}
        className="items-center justify-center"
        importantForAccessibility="no-hide-descendants"
      >
        <Svg width={iconSize} height={iconSize} viewBox="0 0 256 256">
          <Path
            fill="#5B8EC9"
            d="M 49 64 H 61 V 196 A 24 24 0 0 0 85 220 H 181 A 14 14 0 0 1 167 234 H 65 A 32 32 0 0 1 33 202 V 80 A 16 16 0 0 1 49 64 Z"
          />
          <Path
            fill="#F9F7F7"
            fillRule="evenodd"
            d="M 97 22 H 165 L 223 80 V 184 A 22 22 0 0 1 201 206 H 97 A 22 22 0 0 1 75 184 V 44 A 22 22 0 0 1 97 22 Z M 163 40 V 82 H 205 Z M 107 132 H 191 V 156 H 107 Z"
          />
        </Svg>
      </View>
    );
  }

  const backFill =
    variant === 'mono' || variant === 'watermark' ? color : '#3F72AF';
  const frontFill =
    variant === 'mono' || variant === 'watermark' ? color : '#112D4E';
  const opacity = variant === 'watermark' ? 0.1 : 1;

  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" opacity={opacity}>
      <Path
        fill={backFill}
        d="M 49 64 H 61 V 196 A 24 24 0 0 0 85 220 H 181 A 14 14 0 0 1 167 234 H 65 A 32 32 0 0 1 33 202 V 80 A 16 16 0 0 1 49 64 Z"
      />
      <Path
        fill={frontFill}
        fillRule="evenodd"
        d="M 97 22 H 165 L 223 80 V 184 A 22 22 0 0 1 201 206 H 97 A 22 22 0 0 1 75 184 V 44 A 22 22 0 0 1 97 22 Z M 163 40 V 82 H 205 Z M 107 132 H 191 V 156 H 107 Z"
      />
    </Svg>
  );
}
