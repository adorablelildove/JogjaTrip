import React from 'react';
import { X, Download, Copy, CheckCircle2 } from 'lucide-react';

interface GoogleSheetsGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExportXlsx: () => void;
  onCopyTsv: () => void;
}

export const GoogleSheetsGuideModal: React.FC<GoogleSheetsGuideModalProps> = ({
  isOpen,
  onClose,
  onExportXlsx,
  onCopyTsv,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gsheet-guide-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/70">
          <h2 id="gsheet-guide-title" className="font-display text-lg font-bold text-slate-900">
            Cara Pakai di Google Sheets
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-sm text-slate-700">
          <div className="space-y-2">
            <h3 className="font-display font-bold text-slate-900">
              Cara 1: Buka Workbook Lengkap (.xlsx) dengan Warna & Rumus
            </h3>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-600 leading-relaxed">
              <li>
                Klik tombol <strong className="text-slate-900">Export Google Sheet</strong> di pojok kanan atas untuk mengunduh file <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.xlsx</span>.
              </li>
              <li>
                Buka <strong className="text-slate-900">Google Drive</strong> lalu unggah file tersebut, atau buka <strong className="text-slate-900">Google Sheets</strong> &rarr; menu <span className="font-semibold">File &rarr; Import &rarr; Upload</span>.
              </li>
              <li>
                Semua 5 tab (Ringkasan, Cashflow, Itinerary, Booking, Checklist), warna sel, format Rupiah, dan rumus <span className="font-mono text-xs bg-slate-100 px-1 rounded">=SUM / =SUMIF</span> langsung aktif otomatis!
              </li>
            </ol>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  onExportXlsx();
                  onClose();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Workbook (.xlsx) Sekarang</span>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-2">
            <h3 className="font-display font-bold text-slate-900">
              Cara 2: Salin & Tempel Instan (Copy-Paste)
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Ingin langsung tempel tabel tab yang sedang dibuka ke Google Sheet baru? Klik salin di bawah, lalu buka Google Sheet kosong dan tekan <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Ctrl + V</span> (atau <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Cmd + V</span>).
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onCopyTsv();
                  onClose();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4 text-amber-800" aria-hidden="true" />
                <span>Salin Tabel Tab Aktif</span>
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Perubahan di web ini tersimpan otomatis di browser</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
