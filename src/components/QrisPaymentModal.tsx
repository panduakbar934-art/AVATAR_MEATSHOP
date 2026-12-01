import React, { useState, useRef, useEffect } from 'react';
import { PaymentProof } from '../types';
import { formatIDR } from '../utils/currency';
import { validatePaymentProof, savePaymentProof } from '../utils/imageStorage';
import {
  X,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  ShieldCheck,
  QrCode,
} from 'lucide-react';

interface QrisPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  customerName: string;
  onConfirmPayment: (paymentProof: PaymentProof) => void;
}

export const QrisPaymentModal: React.FC<QrisPaymentModalProps> = ({
  isOpen,
  onClose,
  totalAmount,
  customerName,
  onConfirmPayment,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validatePaymentProof(file);
    if (!validation.isValid) {
      setErrorMsg(validation.error || 'File bukti pembayaran tidak valid.');
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      return;
    }

    setErrorMsg(null);
    setSelectedFile(file);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setErrorMsg(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitProof = async () => {
    if (!selectedFile) {
      setErrorMsg('Harap lampirkan foto/file bukti pembayaran QRIS terlebih dahulu.');
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);

    try {
      const fileId = await savePaymentProof(selectedFile);
      const paymentProof: PaymentProof = {
        fileId,
        fileName: selectedFile.name,
        fileType:
          selectedFile.type ||
          (selectedFile.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
        fileSize: selectedFile.size,
        uploadedAt: new Date().toISOString(),
      };
      onConfirmPayment(paymentProof);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menyimpan bukti pembayaran. Silakan coba lagi.');
    } finally {
      setIsUploading(false);
    }
  };

  const isPdf =
    selectedFile?.type === 'application/pdf' ||
    selectedFile?.name.toLowerCase().endsWith('.pdf');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-xl w-full overflow-hidden shadow-2xl animate-scale-in my-4">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF3B20]/10 text-[#FF3B20] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-base text-[#191919]">Pembayaran QRIS</h2>
              <p className="text-[11px] text-stone-500">
                Scan QRIS lalu unggah bukti pembayaran Anda
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
            aria-label="Tutup modal QRIS"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Amount Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FF6B00]/10 to-[#FF3B20]/10 border border-[#FF3B20]/20 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                Total Tagihan ({customerName})
              </span>
              <span className="text-2xl font-black text-[#FF3B20]">
                {formatIDR(totalAmount)}
              </span>
            </div>
            <a
              href="/assets/qris-avatar-meatshop.jpg"
              download="QRIS-Avatar-Meatshop.jpg"
              className="px-3 py-2 rounded-xl bg-white border border-stone-200 hover:border-stone-300 text-stone-700 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#FF3B20]" />
              <span>Simpan QRIS</span>
            </a>
          </div>

          {/* QRIS Image Display */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 flex flex-col items-center gap-2">
            <div className="text-xs font-black text-[#191919] uppercase tracking-wider">
              Scan QRIS Avatar Meatshop
            </div>
            <img
              src="/assets/qris-avatar-meatshop.jpg"
              alt="QRIS Avatar Meatshop - Scan untuk Pembayaran QRIS"
              className="w-full max-w-[280px] object-contain"
            />
            <div className="text-[11px] font-semibold text-stone-500">
              BAKSO AVATAR • NMID: ID1022190449408
            </div>
          </div>

          {/* Attachment Upload Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-800">
                Upload Bukti Pembayaran <span className="text-[#FF3B20]">*</span>
              </label>
              <span className="text-[10px] text-stone-400">JPG, PNG, WEBP, atau PDF (Maks 5MB)</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleFileChange}
              className="hidden"
              id="qris-proof-upload"
            />

            {!selectedFile ? (
              <label
                htmlFor="qris-proof-upload"
                className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-stone-300 hover:border-[#FF3B20] bg-stone-50 hover:bg-[#FF3B20]/5 cursor-pointer transition-all text-center space-y-2"
              >
                <div className="w-11 h-11 rounded-full bg-white border border-stone-200 flex items-center justify-center text-[#FF3B20] shadow-xs">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-stone-800">
                    Klik untuk lampirkan bukti transfer / screenshot QRIS
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    Bukti pembayaran akan masuk ke Riwayat Pemesanan & Dashboard Admin
                  </div>
                </div>
              </label>
            ) : (
              <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate">
                        {selectedFile.name}
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="qris-proof-upload"
                      className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 text-[11px] font-bold cursor-pointer"
                    >
                      Ganti
                    </label>
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Hapus lampiran"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {previewUrl && !isPdf && (
                  <img
                    src={previewUrl}
                    alt="Preview bukti pembayaran"
                    className="w-full max-h-48 object-contain rounded-xl bg-white border border-stone-200"
                  />
                )}

                {isPdf && (
                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-stone-200 text-xs">
                    <FileText className="w-6 h-6 text-red-500 flex-shrink-0" />
                    <span className="font-semibold text-stone-700 truncate">
                      File PDF siap dilampirkan
                    </span>
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Otomatis tersimpan ke riwayat & admin</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-white transition-colors"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmitProof}
              disabled={isUploading || !selectedFile}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-[#FF3B20] hover:bg-[#D92B17] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-[#FF3B20]/25 transition-all"
            >
              {isUploading ? 'Menyimpan...' : 'Selesai & Kirim Bukti'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
