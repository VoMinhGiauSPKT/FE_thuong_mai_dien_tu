'use client';

import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, Loader2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  QR_SCAN_COOLDOWN_MS,
  QR_SCANNER_ELEMENT_ID,
} from '@/lib/constants';

interface QrScannerPanelProps {
  disabled?: boolean;
  onScan: (ticketCode: string) => void;
}

export function QrScannerPanel({
  disabled = false,
  onScan,
}: QrScannerPanelProps) {
  const [cameraActive, setCameraActive] = React.useState(false);
  const [starting, setStarting] = React.useState(false);
  const scannerRef = React.useRef<Html5Qrcode | null>(null);
  const lastScannedRef = React.useRef<{ code: string; at: number } | null>(
    null,
  );
  const onScanRef = React.useRef(onScan);
  const disabledRef = React.useRef(disabled);

  React.useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  React.useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  const stopCamera = React.useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (!instance) {
      setCameraActive(false);
      return;
    }

    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      instance.clear();
    } catch {
      // Ignore cleanup errors when camera is already stopped
    } finally {
      setCameraActive(false);
    }
  }, []);

  React.useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera]);

  async function handleStartCamera() {
    if (starting || cameraActive) return;
    setStarting(true);

    try {
      const scanner = new Html5Qrcode(QR_SCANNER_ELEMENT_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (disabledRef.current) return;
          const code = decodedText.trim().toUpperCase();
          if (!code) return;

          const now = Date.now();
          const last = lastScannedRef.current;
          if (
            last &&
            last.code === code &&
            now - last.at < QR_SCAN_COOLDOWN_MS
          ) {
            return;
          }

          lastScannedRef.current = { code, at: now };
          onScanRef.current(code);
        },
        () => {
          // Frame without QR code - ignore
        },
      );

      setCameraActive(true);
    } catch {
      scannerRef.current = null;
      toast.error(
        'Không thể mở camera. Vui lòng cấp quyền camera hoặc nhập mã thủ công.',
      );
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-border bg-black/90">
        <div
          id={QR_SCANNER_ELEMENT_ID}
          className="min-h-60 w-full [&_video]:w-full [&_video]:object-cover"
        />
        {!cameraActive && !starting ? (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted/90 text-center text-muted-foreground">
            <CameraOff className="size-8" />
            <p className="text-xs font-medium">Camera đang tắt</p>
          </div>
        ) : null}
      </div>

      <Button
        type="button"
        variant={cameraActive ? 'outline' : 'default'}
        disabled={starting}
        onClick={() => {
          if (cameraActive) void stopCamera();
          else void handleStartCamera();
        }}
        className="w-full"
      >
        {starting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : cameraActive ? (
          <CameraOff className="size-4" />
        ) : (
          <Camera className="size-4" />
        )}
        {starting
          ? 'Đang mở camera...'
          : cameraActive
            ? 'Tắt Camera'
            : 'Bật Camera quét QR'}
      </Button>
    </div>
  );
}
