import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CheckCircle2, AlertTriangle, X, QrCode, Loader2 } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { Button } from '@/components/ui/button';

/**
 * QRScanner
 * Real device camera QR scanner powered by html5-qrcode.
 *
 * On a successful scan it:
 *   1. Stops & releases the camera (tracks closed)
 *   2. Calls onScan(decodedText: string)
 *
 * Props:
 *   onScan(decodedText)  - required, fired with the QR's decoded text (e.g. "Vigyan-Entry-101")
 *   onClose()            - close / cancel
 *   title, description   - UI text
 */
const QR_REGION_ID = 'qr-scanner-region';

const QRScanner = ({
  onScan,
  onClose,
  title = 'Scan QR Code',
  description = 'Point your camera at the QR code',
}) => {
  const scannerRef = useRef(null);
  const scannedRef = useRef(false);
  const [status, setStatus] = useState('loading'); // loading | scanning | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const stopScanner = useCallback(async () => {
    const inst = scannerRef.current;
    scannerRef.current = null;
    if (!inst) return;
    try {
      if (inst.isScanning) await inst.stop();
      await inst.clear();
    } catch (e) {
      // ignore
    }
  }, []);

  const handleSuccess = useCallback(
    async (decodedText) => {
      if (scannedRef.current) return;
      scannedRef.current = true;
      setStatus('success');
      await stopScanner();
      onScan?.(decodedText);
    },
    [onScan, stopScanner]
  );

  const start = useCallback(async () => {
    scannedRef.current = false;
    setStatus('loading');
    setErrorMsg('');
    try {
      const html5Qr = new Html5Qrcode(QR_REGION_ID, /* verbose */ false);
      scannerRef.current = html5Qr;
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        handleSuccess,
        () => {
          /* scan-frame failures are expected; ignore */
        }
      );
      setStatus('scanning');
    } catch (err) {
      console.error('QR scanner error:', err);
      setErrorMsg(err?.message || 'Unable to access camera.');
      setStatus('error');
      await stopScanner();
    }
  }, [handleSuccess, stopScanner]);

  useEffect(() => {
    start();
    return () => {
      stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClose = async () => {
    await stopScanner();
    onClose?.();
  };

  const handleRetry = async () => {
    await stopScanner();
    start();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-background/90 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-card glow relative mx-4 w-full max-w-md p-6"
      >
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 z-10 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 text-center">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-2xl bg-muted/30">
          {/* html5-qrcode injects the <video> inside this div */}
          <div id={QR_REGION_ID} className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />

          {status === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/60">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          )}

          {status === 'scanning' && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-3/5 w-3/5 rounded-2xl border-2 border-primary/70" />
              <div className="absolute inset-x-10 h-0.5 animate-scan-line bg-gradient-to-r from-transparent via-primary to-transparent" />
            </div>
          )}

          <AnimatePresence>
            {status === 'success' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                >
                  <CheckCircle2 className="h-16 w-16 text-success" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {status === 'error' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Camera className="h-12 w-12 text-muted-foreground/50" />
            </div>
          )}
        </div>

        <AnimatePresence>
          {status === 'error' && errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex items-center gap-2 rounded-lg bg-warning/10 p-3 text-sm text-warning"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {errorMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 flex flex-col gap-2">
          {status === 'error' && (
            <Button onClick={handleRetry} className="w-full bg-primary text-primary-foreground">
              <Camera className="mr-2 h-4 w-4" /> Retry
            </Button>
          )}
          <Button variant="ghost" onClick={handleClose} className="w-full text-muted-foreground">
            Cancel
          </Button>
        </div>

        <p className="mt-3 flex items-center justify-center gap-1 text-center text-[11px] text-muted-foreground">
          <QrCode className="h-3 w-3" /> Camera closes automatically after a successful scan.
        </p>
      </motion.div>
    </motion.div>
  );
};

export default QRScanner;
