import React from 'react';
import { Copy, FileSpreadsheet, Printer, RotateCcw, Users, Calendar } from 'lucide-react';
import { SelectedCellInfo, TripMeta } from '../types/trip';

interface SpreadsheetToolbarProps {
  meta: TripMeta;
  onUpdateMeta: (meta: TripMeta) => void;
  selectedCell: SelectedCellInfo;
  onCopyTabTsv: () => void;
  onOpenGuide: () => void;
  onPrint: () => void;
  onResetDefault: () => void;
}

export const SpreadsheetToolbar: React.FC<SpreadsheetToolbarProps> = ({
  meta,
  onUpdateMeta,
  selectedCell,
  onCopyTabTsv,
  onOpenGuide,
  onPrint,
  onResetDefault,
}) => {
  return (
    <div className="no-print bg-slate-50 border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
        {/* Editable Trip Header Fields */}
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <input
            type="text"
            value={meta.judul}
            onChange={(e) => onUpdateMeta({ ...meta, judul: e.target.value })}
            aria-label="Judul Trip"
            className="font-display font-bold text-sm sm:text-base text-slate-900 bg-white border border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:outline-none rounded-md px-2.5 py-1.5 min-w-[200px]"
          />
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 rounded-md px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
            <input
              type="date"
              value={meta.tanggalMulai}
              onChange={(e) => onUpdateMeta({ ...meta, tanggalMulai: e.target.value })}
              aria-label="Tanggal Mulai"
              className="bg-transparent text-slate-700 focus:outline-none tabular-nums"
            />
            <span aria-hidden="true" className="text-slate-400">–</span>
            <input
              type="date"
              value={meta.tanggalSelesai}
              onChange={(e) => onUpdateMeta({ ...meta, tanggalSelesai: e.target.value })}
              aria-label="Tanggal Selesai"
              className="bg-transparent text-slate-700 focus:outline-none tabular-nums"
            />
          </div>
          <label className="flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 rounded-md px-2.5 py-1.5">
            <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
            <input
              type="number"
              min={1}
              max={50}
              value={meta.jumlahOrang}
              onChange={(e) =>
                onUpdateMeta({ ...meta, jumlahOrang: Math.max(1, Number(e.target.value) || 1) })
              }
              aria-label="Jumlah Orang"
              className="w-10 bg-transparent font-semibold text-slate-800 focus:outline-none tabular-nums text-center"
            />
            <span>Orang</span>
          </label>
        </div>

        {/* Workspace Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyTabTsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            <span>Salin ke GSheet</span>
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>Cara Buka di GSheet</span>
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
            <span>Cetak</span>
          </button>
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Contoh</span>
          </button>
        </div>
      </div>

      {/* Classic Google Sheets Formula Bar */}
      <div className="bg-white border-t border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-9 flex items-center gap-3 text-xs">
          <div className="font-mono font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded px-2 py-0.5 min-w-[125px] text-center whitespace-nowrap shrink-0">
            {selectedCell.sheet}!{selectedCell.ref}
          </div>
          <div className="font-mono italic font-semibold text-emerald-700 select-none shrink-0">
            fx
          </div>
          <div className="flex-1 font-mono text-slate-700 truncate">
            {selectedCell.formula || selectedCell.displayValue}
          </div>
        </div>
      </div>
    </div>
  );
};
