import React, { useEffect, useState } from 'react';
import { PaymentProof } from '../types';
import { getImage } from '../utils/imageStorage';
import { FileText, Download, Maximize2, X, Image as ImageIcon, CheckCircle2 } from 'lucide-react';

interface PaymentProofViewerProps {
  paymentProof?: PaymentProof;
  compact?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const PaymentProofViewer: React.FC<PaymentProofViewerProps> = ({
  paymentProof,
  compact = false,
}) => {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    if (!paymentProof?.fileId) {
      setFileUrl(null);
      return;
    }

    setIsLoading(true);
    getImage(paymentProof.fileId)
      .then((url) => {
        if (mounted) {
          setFileUrl(url);
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [paymentProof?.fileId]);

  if (!paymentProof) return null;

  const isPdf =
    paymentProof.fileType === 'application/pdf' ||
    paymentProof.fileName.toLowerCase().endsWith('.pdf');

  return (
    <>
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
              {isPdf ? <FileText className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-stone-900 truncate">
                  {paymentProof.fileName}
                </span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              </div>
              <div className="text-[10px] text-stone-500">
                {formatFileSize(paymentProof.fileSize)} •{' '}
                {new Date(paymentProof.uploadedAt).toLocaleString('id-ID', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </div>
            </div>
          </div>

          {fileUrl && (
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {!isPdf && (
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-stone-300 text-stone-700 text-[11px] font-bold flex items-center gap-1 transition-colors"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Lihat</span>
                </button>
              )}
              <a
                href={fileUrl}
                download={paymentProof.fileName}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
              >
                <Download className="w-3 h-3" />
                <span>{isPdf ? 'Buka PDF' : 'Unduh'}</span>
              </a>
            </div>
          )}
        </div>

        {!compact && (
          <div>
            {isLoading ? (
              <div className="h-28 rounded-xl bg-white/80 border border-stone-200 flex items-center justify-center text-xs text-stone-400">
                Memuat bukti pembayaran...
              </div>
            ) : !fileUrl ? (
              <div className="p-3 rounded-xl bg-white/80 border border-stone-200 text-[11px] text-stone-500">
                Lampiran tersimpan pada sesi browser sebelumnya dan tidak tersedia lagi di IndexedDB.
              </div>
            ) : isPdf ? (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 hover:border-emerald-300 transition-colors"
              >
                <FileText className="w-8 h-8 text-red-500 flex-shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-stone-800">Dokumen Bukti Pembayaran (PDF)</div>
                  <div className="text-stone-500">Klik untuk membuka dokumen di tab baru</div>
                </div>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="group relative block w-full overflow-hidden rounded-xl border border-stone-200 bg-white"
              >
                <img
                  src={fileUrl}
                  alt={`Bukti pembayaran ${paymentProof.fileName}`}
                  className="w-full max-h-56 object-contain bg-stone-100"
                />
                <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold opacity-90 group-hover:opacity-100 flex items-center gap-1">
                  <Maximize2 className="w-3 h-3" />
                  <span>Perbesar</span>
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {isLightboxOpen && fileUrl && !isPdf && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-[#191919] truncate">
                  Bukti Pembayaran — {paymentProof.fileName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-stone-100 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={fileUrl}
                alt={`Bukti pembayaran ${paymentProof.fileName}`}
                className="max-w-full max-h-[68vh] object-contain rounded-xl shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
