/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LayoutDashboard,
  Wallet,
  CalendarDays,
  Hotel,
  CheckSquare,
} from 'lucide-react';
import { DEFAULT_JOGJA_WORKBOOK } from './data/defaultJogjaTrip';
import {
  BookingRow,
  CashflowCategory,
  CashflowRow,
  SelectedCellInfo,
  SheetTabId,
  TripWorkbook,
} from './types/trip';
import { exportWorkbookToXlsx } from './utils/exportXlsx';
import { formatRp, toTsv } from './utils/formatters';
import { TopBar } from './components/TopBar';
import { SpreadsheetToolbar } from './components/SpreadsheetToolbar';
import { RingkasanSheet } from './components/RingkasanSheet';
import { CashflowSheet } from './components/CashflowSheet';
import { ItinerarySheet } from './components/ItinerarySheet';
import { BookingSheet } from './components/BookingSheet';
import { ChecklistSheet } from './components/ChecklistSheet';
import { GoogleSheetsGuideModal } from './components/GoogleSheetsGuideModal';

const STORAGE_KEY = 'jogja_trip_workbook_v1';

const SHEET_TABS: {
  id: SheetTabId;
  label: string;
  activeBorder: string;
  activeBg: string;
  activeText: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'ringkasan',
    label: 'Ringkasan',
    activeBorder: 'border-emerald-600',
    activeBg: 'bg-emerald-50',
    activeText: 'text-emerald-800',
    icon: LayoutDashboard,
  },
  {
    id: 'cashflow',
    label: 'Cashflow',
    activeBorder: 'border-teal-600',
    activeBg: 'bg-teal-50',
    activeText: 'text-teal-800',
    icon: Wallet,
  },
  {
    id: 'itinerary',
    label: 'Itinerary',
    activeBorder: 'border-amber-600',
    activeBg: 'bg-amber-50',
    activeText: 'text-amber-800',
    icon: CalendarDays,
  },
  {
    id: 'booking',
    label: 'Booking',
    activeBorder: 'border-blue-600',
    activeBg: 'bg-blue-50',
    activeText: 'text-blue-800',
    icon: Hotel,
  },
  {
    id: 'checklist',
    label: 'Checklist',
    activeBorder: 'border-violet-600',
    activeBg: 'bg-violet-50',
    activeText: 'text-violet-800',
    icon: CheckSquare,
  },
];

function loadSavedWorkbook(): TripWorkbook {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_JOGJA_WORKBOOK;
    const parsed = JSON.parse(raw) as TripWorkbook;
    if (!parsed.meta || !Array.isArray(parsed.cashflow) || !Array.isArray(parsed.itinerary)) {
      return DEFAULT_JOGJA_WORKBOOK;
    }
    return parsed;
  } catch {
    return DEFAULT_JOGJA_WORKBOOK;
  }
}

function mapBookingCategoryToCashflow(cat: BookingRow['kategori']): CashflowCategory {
  if (cat === 'Hotel / Penginapan') return 'Akomodasi';
  if (cat === 'Sewa Kendaraan' || cat === 'Tiket Kereta / Pesawat') return 'Transportasi';
  return 'Tiket Wisata';
}

export default function App() {
  const [workbook, setWorkbook] = useState<TripWorkbook>(loadSavedWorkbook);
  const [activeTab, setActiveTab] = useState<SheetTabId>('ringkasan');
  const [isExporting, setIsExporting] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [selectedCell, setSelectedCell] = useState<SelectedCellInfo>({
    sheet: 'Ringkasan',
    ref: 'B5',
    formula: '=SUMIF(Cashflow!C2:C100,"Pemasukan",Cashflow!G2:G100)',
    displayValue: formatRp(
      workbook.cashflow
        .filter((c) => c.tipe === 'Pemasukan')
        .reduce((s, c) => s + c.nominal, 0)
    ),
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workbook));
    } catch {
      // Ignore storage quota errors
    }
  }, [workbook]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const handleExportXlsx = async () => {
    setIsExporting(true);
    try {
      await exportWorkbookToXlsx(workbook);
      showToast('Workbook (.xlsx) siap Google Sheets berhasil diunduh!');
    } catch (err) {
      console.error('Export failed:', err);
      showToast('Gagal mengekspor file .xlsx. Silakan coba lagi.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyTabTsv = async () => {
    let rows: (string | number | boolean)[][] = [];
    if (activeTab === 'cashflow') {
      rows = [
        ['Tanggal', 'Hari', 'Tipe', 'Kategori', 'Keterangan', 'Metode', 'Nominal (Rp)'],
        ...workbook.cashflow.map((c) => [
          c.tanggal,
          c.hari,
          c.tipe,
          c.kategori,
          c.keterangan,
          c.metode,
          c.nominal,
        ]),
      ];
    } else if (activeTab === 'itinerary') {
      rows = [
        [
          'Hari',
          'Tanggal',
          'Waktu',
          'Destinasi / Aktivitas',
          'Lokasi',
          'Transportasi',
          'Estimasi Biaya (Rp)',
          'Status',
          'Catatan',
        ],
        ...workbook.itinerary.map((it) => [
          it.hari,
          it.tanggal,
          it.waktu,
          it.aktivitas,
          it.lokasi,
          it.transportasi,
          it.estimasiBiaya,
          it.status,
          it.catatan,
        ]),
      ];
    } else if (activeTab === 'booking') {
      rows = [
        [
          'Kategori',
          'Nama Layanan',
          'Kode Booking',
          'Kontak Vendor',
          'Mulai',
          'Selesai',
          'Total Harga (Rp)',
          'Sudah Dibayar (Rp)',
          'Sisa Tagihan (Rp)',
          'Status Bayar',
          'Catatan',
        ],
        ...workbook.bookings.map((b) => [
          b.kategori,
          b.namaLayanan,
          b.kodeBooking,
          b.kontakVendor,
          b.tanggalMulai,
          b.tanggalSelesai,
          b.totalHarga,
          b.sudahDibayar,
          Math.max(0, b.totalHarga - b.sudahDibayar),
          b.statusBayar,
          b.catatan,
        ]),
      ];
    } else if (activeTab === 'checklist') {
      rows = [
        ['Kategori', 'Item', 'Qty', 'PIC', 'Prioritas', 'Status', 'Catatan'],
        ...workbook.checklist.map((ck) => [
          ck.kategori,
          ck.item,
          ck.qty,
          ck.pic,
          ck.prioritas,
          ck.selesai ? 'Siap' : 'Belum',
          ck.catatan,
        ]),
      ];
    } else {
      rows = [
        ['Kategori Budget', 'Rencana Budget (Rp)', 'Realisasi Cashflow (Rp)', 'Sisa (Rp)'],
        ...workbook.budgetTargets.map((bt) => {
          const actual = workbook.cashflow
            .filter((c) => c.tipe === 'Pengeluaran' && c.kategori === bt.kategori)
            .reduce((s, c) => s + c.nominal, 0);
          return [bt.kategori, bt.rencana, actual, bt.rencana - actual];
        }),
      ];
    }

    try {
      await navigator.clipboard.writeText(toTsv(rows));
      showToast(`Tabel tab ${activeTab} disalin! Tekan Ctrl+V di Google Sheets.`);
    } catch {
      showToast('Izin clipboard ditolak browser. Gunakan tombol Export Google Sheet (.xlsx).');
    }
  };

  const handleSyncBookingToCashflow = (booking: BookingRow) => {
    if (booking.sudahDibayar <= 0) return;
    const newCashflowRow: CashflowRow = {
      id: `cf-bk-${Date.now()}`,
      tanggal: booking.tanggalMulai,
      hari: 'Pra-Trip',
      tipe: 'Pengeluaran',
      kategori: mapBookingCategoryToCashflow(booking.kategori),
      keterangan: `${booking.statusBayar === 'Lunas' ? 'Pelunasan' : 'DP'} ${booking.namaLayanan} (${booking.kodeBooking})`,
      metode: 'Transfer Bank',
      nominal: booking.sudahDibayar,
    };

    setWorkbook((prev) => ({
      ...prev,
      cashflow: [...prev.cashflow, newCashflowRow],
      bookings: prev.bookings.map((b) =>
        b.id === booking.id ? { ...b, syncedToCashflow: true } : b
      ),
    }));
    showToast(`Pembayaran "${booking.namaLayanan}" dicatat ke tab Cashflow!`);
  };

  const handleConfirmReset = () => {
    setWorkbook(DEFAULT_JOGJA_WORKBOOK);
    setConfirmResetOpen(false);
    showToast('Data dikembalikan ke template Trip Jogja 4H3M awal.');
  };

  const getTabCount = (id: SheetTabId): string => {
    if (id === 'cashflow') return String(workbook.cashflow.length);
    if (id === 'itinerary') return String(workbook.itinerary.length);
    if (id === 'booking') return String(workbook.bookings.length);
    if (id === 'checklist') return String(workbook.checklist.length);
    return String(workbook.budgetTargets.length);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportXlsx={handleExportXlsx}
        isExporting={isExporting}
      />

      <SpreadsheetToolbar
        meta={workbook.meta}
        onUpdateMeta={(meta) => setWorkbook((prev) => ({ ...prev, meta }))}
        selectedCell={selectedCell}
        onCopyTabTsv={handleCopyTabTsv}
        onOpenGuide={() => setIsGuideOpen(true)}
        onPrint={() => window.print()}
        onResetDefault={() => setConfirmResetOpen(true)}
      />

      {/* Mobile Sheet Switcher (hidden on desktop where TopBar + bottom bar show tabs) */}
      <div className="no-print md:hidden bg-white border-b border-slate-200 px-4 py-2 overflow-x-auto">
        <div className="flex items-center gap-1.5">
          {SHEET_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? `${tab.activeBg} ${tab.activeText} ${tab.activeBorder}`
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Sheet Viewport */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'ringkasan' && (
          <RingkasanSheet
            workbook={workbook}
            onUpdateBudgetTargets={(budgetTargets) =>
              setWorkbook((prev) => ({ ...prev, budgetTargets }))
            }
            onNavigateTab={setActiveTab}
            onSelectCell={setSelectedCell}
          />
        )}

        {activeTab === 'cashflow' && (
          <CashflowSheet
            rows={workbook.cashflow}
            onChangeRows={(cashflow) => setWorkbook((prev) => ({ ...prev, cashflow }))}
            onSelectCell={setSelectedCell}
          />
        )}

        {activeTab === 'itinerary' && (
          <ItinerarySheet
            rows={workbook.itinerary}
            onChangeRows={(itinerary) => setWorkbook((prev) => ({ ...prev, itinerary }))}
            onSelectCell={setSelectedCell}
          />
        )}

        {activeTab === 'booking' && (
          <BookingSheet
            rows={workbook.bookings}
            onChangeRows={(bookings) => setWorkbook((prev) => ({ ...prev, bookings }))}
            onSyncBookingToCashflow={handleSyncBookingToCashflow}
            onSelectCell={setSelectedCell}
          />
        )}

        {activeTab === 'checklist' && (
          <ChecklistSheet
            rows={workbook.checklist}
            onChangeRows={(checklist) => setWorkbook((prev) => ({ ...prev, checklist }))}
            onSelectCell={setSelectedCell}
          />
        )}
      </main>

      {/* Google Sheets-style Colorful Bottom Sheet Tabs Bar */}
      <footer className="no-print bg-white border-t border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 overflow-x-auto">
            {SHEET_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-t-2 rounded-b-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? `${tab.activeBorder} ${tab.activeBg} ${tab.activeText}`
                      : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">
                    ({getTabCount(tab.id)})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-xs text-slate-500">
            Data tersimpan otomatis di browser · Klik sel untuk mengedit langsung
          </div>
        </div>
      </footer>

      {/* Guide Modal */}
      <GoogleSheetsGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onExportXlsx={handleExportXlsx}
        onCopyTsv={handleCopyTabTsv}
      />

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h2 id="reset-dialog-title" className="font-display text-base font-bold text-slate-900">
              Reset ke Template Contoh Jogja?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Semua perubahan yang kamu buat di Cashflow, Itinerary, Booking, dan Checklist akan dikembalikan ke data contoh Trip Yogyakarta 4H3M awal.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors cursor-pointer"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 right-6 z-50 flex items-center gap-2.5 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
