import React, { useMemo, useState } from 'react';
import { ArrowRightCircle, Check, Plus, Trash2 } from 'lucide-react';
import {
  BookingCategory,
  BookingPaymentStatus,
  BookingRow,
  SelectedCellInfo,
} from '../types/trip';
import { formatRp, parseNumberInput } from '../utils/formatters';

interface BookingSheetProps {
  rows: BookingRow[];
  onChangeRows: (rows: BookingRow[]) => void;
  onSyncBookingToCashflow: (booking: BookingRow) => void;
  onSelectCell: (cell: SelectedCellInfo) => void;
}

const BOOKING_CATS: BookingCategory[] = [
  'Hotel / Penginapan',
  'Sewa Kendaraan',
  'Tiket Kereta / Pesawat',
  'Tur / Aktivitas',
];

const PAYMENT_STATUSES: BookingPaymentStatus[] = ['Lunas', 'DP', 'Belum Bayar'];

const CAT_CELL_STYLE: Record<BookingCategory, string> = {
  'Hotel / Penginapan': 'bg-blue-50 text-blue-900',
  'Sewa Kendaraan': 'bg-amber-50 text-amber-900',
  'Tiket Kereta / Pesawat': 'bg-violet-50 text-violet-900',
  'Tur / Aktivitas': 'bg-emerald-50 text-emerald-900',
};

const PAY_CELL_STYLE: Record<BookingPaymentStatus, string> = {
  Lunas: 'bg-emerald-50 text-emerald-800',
  DP: 'bg-amber-50 text-amber-800',
  'Belum Bayar': 'bg-rose-50 text-rose-800',
};

export const BookingSheet: React.FC<BookingSheetProps> = ({
  rows,
  onChangeRows,
  onSyncBookingToCashflow,
  onSelectCell,
}) => {
  const [catFilter, setCatFilter] = useState<'Semua' | BookingCategory>('Semua');

  const indexedRows = useMemo(
    () => rows.map((row, idx) => ({ ...row, sheetRowNumber: idx + 2 })),
    [rows]
  );

  const visibleRows = useMemo(() => {
    if (catFilter === 'Semua') return indexedRows;
    return indexedRows.filter((r) => r.kategori === catFilter);
  }, [indexedRows, catFilter]);

  const totalHarga = visibleRows.reduce((s, r) => s + r.totalHarga, 0);
  const totalPaid = visibleRows.reduce((s, r) => s + r.sudahDibayar, 0);
  const totalSisa = visibleRows.reduce((s, r) => s + Math.max(0, r.totalHarga - r.sudahDibayar), 0);

  const updateRow = (id: string, patch: Partial<BookingRow>) => {
    onChangeRows(
      rows.map((r) => {
        if (r.id !== id) return r;
        const merged = { ...r, ...patch };
        if (patch.totalHarga !== undefined || patch.sudahDibayar !== undefined) {
          if (merged.sudahDibayar >= merged.totalHarga && merged.totalHarga > 0) {
            merged.statusBayar = 'Lunas';
          } else if (merged.sudahDibayar > 0) {
            merged.statusBayar = 'DP';
          } else {
            merged.statusBayar = 'Belum Bayar';
          }
        }
        return merged;
      })
    );
  };

  const addRow = (kategori: BookingCategory = 'Hotel / Penginapan') => {
    const newRow: BookingRow = {
      id: `bk-${Date.now()}`,
      kategori,
      namaLayanan:
        kategori === 'Sewa Kendaraan'
          ? 'Rental Kendaraan Baru'
          : kategori === 'Hotel / Penginapan'
            ? 'Nama Hotel / Homestay'
            : 'Pemesanan Baru',
      kodeBooking: 'KODE-001',
      kontakVendor: 'WA 0812-...',
      tanggalMulai: '2026-12-18',
      tanggalSelesai: '2026-12-19',
      totalHarga: 0,
      sudahDibayar: 0,
      statusBayar: 'Belum Bayar',
      catatan: '',
      syncedToCashflow: false,
    };
    onChangeRows([...rows, newRow]);
  };

  const deleteRow = (id: string) => {
    onChangeRows(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Header Filter & Quick Add */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['Semua', ...BOOKING_CATS] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                catFilter === cat
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addRow('Sewa Kendaraan')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sewa Kendaraan</span>
          </button>
          <button
            type="button"
            onClick={() => addRow('Hotel / Penginapan')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Booking</span>
          </button>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto sheet-scroll">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[1280px]">
            <thead>
              <tr className="bg-slate-100 text-slate-500 font-mono text-[11px] border-b border-slate-200 select-none">
                <th className="w-10 py-1 px-2 text-center border-r border-slate-200" />
                <th className="py-1 px-2 text-center border-r border-slate-200">A</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">B</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">C</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">D</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">E</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">F</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">G</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">H</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">I</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">J</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">K</th>
                <th className="py-1 px-2 text-center border-r border-slate-200">Sinkron</th>
                <th className="w-10 py-1 px-2 text-center" />
              </tr>
              <tr className="bg-blue-600 text-white text-xs font-semibold">
                <th className="py-2.5 px-2 text-center bg-blue-700 border-r border-blue-500 font-mono">
                  1
                </th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 w-40">Kategori</th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 min-w-[230px]">
                  Nama Hotel / Kendaraan / Tiket
                </th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 w-32">Kode Booking</th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 w-40">
                  Kontak Vendor
                </th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 w-32">
                  Check-in / Mulai
                </th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 w-32">
                  Check-out / Selesai
                </th>
                <th className="py-2.5 px-3 text-right border-r border-blue-500 w-32">
                  Total (Rp)
                </th>
                <th className="py-2.5 px-3 text-right border-r border-blue-500 w-32">
                  Dibayar/DP
                </th>
                <th className="py-2.5 px-3 text-right border-r border-blue-500 w-32">
                  Sisa Tagihan
                </th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 w-28">Status</th>
                <th className="py-2.5 px-3 text-left border-r border-blue-500 min-w-[180px]">
                  Catatan
                </th>
                <th className="py-2.5 px-3 text-center border-r border-blue-500 w-32">
                  Ke Cashflow
                </th>
                <th className="py-2.5 px-2 w-10" aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={14} className="py-12 text-center text-slate-500">
                    Belum ada data booking di kategori ini.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const rNum = row.sheetRowNumber;
                  const sisa = Math.max(0, row.totalHarga - row.sudahDibayar);
                  return (
                    <tr
                      key={row.id}
                      className="border-t border-slate-200 hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-1.5 px-2 text-center font-mono text-[11px] text-slate-500 bg-slate-50 border-r border-slate-200 select-none">
                        {rNum}
                      </td>
                      <td className={`p-1 border-r border-slate-200 ${CAT_CELL_STYLE[row.kategori]}`}>
                        <select
                          value={row.kategori}
                          onChange={(e) =>
                            updateRow(row.id, { kategori: e.target.value as BookingCategory })
                          }
                          aria-label={`Kategori booking ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs font-medium bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                          {BOOKING_CATS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Booking',
                            ref: `B${rNum}`,
                            formula: row.namaLayanan,
                            displayValue: row.namaLayanan,
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <input
                          type="text"
                          value={row.namaLayanan}
                          onChange={(e) => updateRow(row.id, { namaLayanan: e.target.value })}
                          aria-label={`Nama layanan booking ${rNum}`}
                          className="w-full px-2 py-1 font-medium text-slate-900 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="text"
                          value={row.kodeBooking}
                          onChange={(e) => updateRow(row.id, { kodeBooking: e.target.value })}
                          aria-label={`Kode booking ${rNum}`}
                          className="w-full px-2 py-1 font-mono text-xs text-slate-800 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="text"
                          value={row.kontakVendor}
                          onChange={(e) => updateRow(row.id, { kontakVendor: e.target.value })}
                          aria-label={`Kontak vendor ${rNum}`}
                          className="w-full px-2 py-1 text-xs text-slate-700 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="date"
                          value={row.tanggalMulai}
                          onChange={(e) => updateRow(row.id, { tanggalMulai: e.target.value })}
                          aria-label={`Tanggal mulai ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 tabular-nums"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="date"
                          value={row.tanggalSelesai}
                          onChange={(e) => updateRow(row.id, { tanggalSelesai: e.target.value })}
                          aria-label={`Tanggal selesai ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 tabular-nums"
                        />
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Booking',
                            ref: `G${rNum}`,
                            formula: String(row.totalHarga),
                            displayValue: formatRp(row.totalHarga),
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <input
                          type="text"
                          value={row.totalHarga.toLocaleString('id-ID')}
                          onChange={(e) =>
                            updateRow(row.id, {
                              totalHarga: Math.max(0, parseNumberInput(e.target.value)),
                            })
                          }
                          aria-label={`Total harga ${rNum}`}
                          className="w-full px-2 py-1 text-right font-mono font-semibold text-slate-900 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 tabular-nums"
                        />
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Booking',
                            ref: `H${rNum}`,
                            formula: String(row.sudahDibayar),
                            displayValue: formatRp(row.sudahDibayar),
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <input
                          type="text"
                          value={row.sudahDibayar.toLocaleString('id-ID')}
                          onChange={(e) =>
                            updateRow(row.id, {
                              sudahDibayar: Math.max(0, parseNumberInput(e.target.value)),
                            })
                          }
                          aria-label={`Sudah dibayar ${rNum}`}
                          className="w-full px-2 py-1 text-right font-mono font-semibold text-emerald-700 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 tabular-nums"
                        />
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Booking',
                            ref: `I${rNum}`,
                            formula: `=G${rNum}-H${rNum}`,
                            displayValue: formatRp(sisa),
                          })
                        }
                        className={`py-1.5 px-3 text-right font-mono font-bold border-r border-slate-200 tabular-nums cursor-pointer ${
                          sisa > 0 ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {formatRp(sisa)}
                      </td>
                      <td
                        className={`p-1 border-r border-slate-200 ${PAY_CELL_STYLE[row.statusBayar]}`}
                      >
                        <select
                          value={row.statusBayar}
                          onChange={(e) =>
                            updateRow(row.id, {
                              statusBayar: e.target.value as BookingPaymentStatus,
                            })
                          }
                          aria-label={`Status bayar ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs font-semibold bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        >
                          {PAYMENT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="text"
                          value={row.catatan}
                          onChange={(e) => updateRow(row.id, { catatan: e.target.value })}
                          placeholder="Catatan..."
                          aria-label={`Catatan booking ${rNum}`}
                          className="w-full px-2 py-1 text-xs text-slate-600 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200 text-center">
                        {row.syncedToCashflow ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Tercatat
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={row.sudahDibayar <= 0}
                            onClick={() => onSyncBookingToCashflow(row)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed rounded transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <ArrowRightCircle className="w-3 h-3" aria-hidden="true" />
                            <span>Catat Kas</span>
                          </button>
                        )}
                      </td>
                      <td className="p-1 text-center">
                        <button
                          type="button"
                          onClick={() => deleteRow(row.id)}
                          aria-label={`Hapus booking ${row.namaLayanan}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-blue-200 bg-blue-50 font-bold text-slate-900">
                <td className="py-2.5 px-2 text-center font-mono text-[11px] text-blue-800 border-r border-blue-200">
                  &Sigma;
                </td>
                <td colSpan={6} className="py-2.5 px-3 border-r border-blue-200">
                  REKAP PEMESANAN ({visibleRows.length} booking)
                </td>
                <td
                  onClick={() =>
                    onSelectCell({
                      sheet: 'Booking',
                      ref: `G${rows.length + 2}`,
                      formula: `=SUM(G2:G${rows.length + 1})`,
                      displayValue: formatRp(totalHarga),
                    })
                  }
                  className="py-2.5 px-3 text-right font-mono border-r border-blue-200 tabular-nums cursor-pointer"
                >
                  {formatRp(totalHarga)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-emerald-800 border-r border-blue-200 tabular-nums">
                  {formatRp(totalPaid)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-rose-700 border-r border-blue-200 tabular-nums">
                  {formatRp(totalSisa)}
                </td>
                <td colSpan={4} />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
