import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, MapPin, Plus, Trash2 } from 'lucide-react';
import { ItineraryRow, ItineraryStatus, SelectedCellInfo } from '../types/trip';
import { formatDateShort, formatRp, parseNumberInput } from '../utils/formatters';

interface ItinerarySheetProps {
  rows: ItineraryRow[];
  onChangeRows: (rows: ItineraryRow[]) => void;
  onSelectCell: (cell: SelectedCellInfo) => void;
}

const ITIN_DAYS: ItineraryRow['hari'][] = ['Hari 1', 'Hari 2', 'Hari 3', 'Hari 4'];
const STATUSES: ItineraryStatus[] = ['Terjadwal', 'Selesai', 'Opsional', 'Dibatalkan'];

const DAY_THEME: Record<
  ItineraryRow['hari'],
  { cell: string; border: string; headerBg: string; headerText: string }
> = {
  'Hari 1': {
    cell: 'bg-emerald-50 text-emerald-900',
    border: 'border-emerald-200',
    headerBg: 'bg-emerald-600',
    headerText: 'text-emerald-800',
  },
  'Hari 2': {
    cell: 'bg-amber-50 text-amber-900',
    border: 'border-amber-200',
    headerBg: 'bg-amber-600',
    headerText: 'text-amber-800',
  },
  'Hari 3': {
    cell: 'bg-blue-50 text-blue-900',
    border: 'border-blue-200',
    headerBg: 'bg-blue-600',
    headerText: 'text-blue-800',
  },
  'Hari 4': {
    cell: 'bg-violet-50 text-violet-900',
    border: 'border-violet-200',
    headerBg: 'bg-violet-600',
    headerText: 'text-violet-800',
  },
};

const STATUS_CELL_STYLE: Record<ItineraryStatus, string> = {
  Selesai: 'bg-emerald-50 text-emerald-800',
  Terjadwal: 'bg-blue-50 text-blue-800',
  Opsional: 'bg-amber-50 text-amber-800',
  Dibatalkan: 'bg-rose-50 text-rose-800',
};

export const ItinerarySheet: React.FC<ItinerarySheetProps> = ({
  rows,
  onChangeRows,
  onSelectCell,
}) => {
  const [dayFilter, setDayFilter] = useState<'Semua' | ItineraryRow['hari']>('Semua');
  const [viewMode, setViewMode] = useState<'grid' | 'cards'>('grid');

  const indexedRows = useMemo(
    () => rows.map((row, idx) => ({ ...row, sheetRowNumber: idx + 2 })),
    [rows]
  );

  const visibleRows = useMemo(() => {
    if (dayFilter === 'Semua') return indexedRows;
    return indexedRows.filter((r) => r.hari === dayFilter);
  }, [indexedRows, dayFilter]);

  const totalEstimated = visibleRows.reduce((sum, r) => sum + r.estimasiBiaya, 0);

  const updateRow = (id: string, patch: Partial<ItineraryRow>) => {
    onChangeRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    const targetDay = dayFilter === 'Semua' ? 'Hari 1' : dayFilter;
    const sampleDate = rows.find((r) => r.hari === targetDay)?.tanggal || '2026-12-18';
    const newRow: ItineraryRow = {
      id: `it-${Date.now()}`,
      hari: targetDay,
      tanggal: sampleDate,
      waktu: '10:00 - 12:00',
      aktivitas: 'Destinasi / Kuliner Baru',
      lokasi: 'Yogyakarta',
      transportasi: 'Sewa Motor',
      estimasiBiaya: 50000,
      status: 'Terjadwal',
      catatan: '',
    };
    onChangeRows([...rows, newRow]);
  };

  const deleteRow = (id: string) => {
    onChangeRows(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Toolbar & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(['Semua', ...ITIN_DAYS] as const).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setDayFilter(day)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  dayFilter === day
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {day === 'Semua' ? 'Semua Hari' : day}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tabel Sheet</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kartu Harian</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tambah Jadwal</span>
        </button>
      </div>

      {viewMode === 'grid' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto sheet-scroll">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[1080px]">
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
                  <th className="w-10 py-1 px-2 text-center" />
                </tr>
                <tr className="bg-amber-600 text-white text-xs font-semibold">
                  <th className="py-2.5 px-2 text-center bg-amber-700 border-r border-amber-500 font-mono">
                    1
                  </th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 w-24">Hari</th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 w-32">Tanggal</th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 w-32">Waktu</th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 min-w-[240px]">
                    Destinasi / Aktivitas
                  </th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 w-44">
                    Lokasi / Area
                  </th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 w-40">
                    Transportasi
                  </th>
                  <th className="py-2.5 px-3 text-right border-r border-amber-500 w-36">
                    Est. Biaya (Rp)
                  </th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 w-28">Status</th>
                  <th className="py-2.5 px-3 text-left border-r border-amber-500 min-w-[200px]">
                    Catatan / Tips
                  </th>
                  <th className="py-2.5 px-2 w-10" aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center text-slate-500">
                      Belum ada agenda untuk filter hari ini.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => {
                    const rNum = row.sheetRowNumber;
                    return (
                      <tr
                        key={row.id}
                        className="border-t border-slate-200 hover:bg-amber-50/30 transition-colors"
                      >
                        <td className="py-1.5 px-2 text-center font-mono text-[11px] text-slate-500 bg-slate-50 border-r border-slate-200 select-none">
                          {rNum}
                        </td>
                        <td
                          onClick={() =>
                            onSelectCell({
                              sheet: 'Itinerary',
                              ref: `A${rNum}`,
                              formula: row.hari,
                              displayValue: row.hari,
                            })
                          }
                          className={`p-1 border-r border-slate-200 ${DAY_THEME[row.hari].cell}`}
                        >
                          <select
                            value={row.hari}
                            onChange={(e) =>
                              updateRow(row.id, { hari: e.target.value as ItineraryRow['hari'] })
                            }
                            aria-label={`Hari jadwal ${rNum}`}
                            className="w-full px-1.5 py-1 text-xs font-semibold bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                          >
                            {ITIN_DAYS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="date"
                            value={row.tanggal}
                            onChange={(e) => updateRow(row.id, { tanggal: e.target.value })}
                            aria-label={`Tanggal jadwal ${rNum}`}
                            className="w-full px-1.5 py-1 text-xs bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 tabular-nums"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={row.waktu}
                            onChange={(e) => updateRow(row.id, { waktu: e.target.value })}
                            aria-label={`Waktu jadwal ${rNum}`}
                            className="w-full px-2 py-1 font-mono text-xs bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 tabular-nums"
                          />
                        </td>
                        <td
                          onClick={() =>
                            onSelectCell({
                              sheet: 'Itinerary',
                              ref: `D${rNum}`,
                              formula: row.aktivitas,
                              displayValue: row.aktivitas,
                            })
                          }
                          className="p-1 border-r border-slate-200"
                        >
                          <input
                            type="text"
                            value={row.aktivitas}
                            onChange={(e) => updateRow(row.id, { aktivitas: e.target.value })}
                            aria-label={`Aktivitas jadwal ${rNum}`}
                            className="w-full px-2 py-1 font-medium text-slate-900 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={row.lokasi}
                            onChange={(e) => updateRow(row.id, { lokasi: e.target.value })}
                            aria-label={`Lokasi jadwal ${rNum}`}
                            className="w-full px-2 py-1 text-slate-700 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={row.transportasi}
                            onChange={(e) => updateRow(row.id, { transportasi: e.target.value })}
                            aria-label={`Transportasi jadwal ${rNum}`}
                            className="w-full px-2 py-1 text-slate-700 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </td>
                        <td
                          onClick={() =>
                            onSelectCell({
                              sheet: 'Itinerary',
                              ref: `G${rNum}`,
                              formula: String(row.estimasiBiaya),
                              displayValue: formatRp(row.estimasiBiaya),
                            })
                          }
                          className="p-1 border-r border-slate-200"
                        >
                          <input
                            type="text"
                            value={row.estimasiBiaya.toLocaleString('id-ID')}
                            onChange={(e) =>
                              updateRow(row.id, {
                                estimasiBiaya: Math.max(0, parseNumberInput(e.target.value)),
                              })
                            }
                            aria-label={`Estimasi biaya jadwal ${rNum}`}
                            className="w-full px-2 py-1 text-right font-mono font-semibold text-slate-900 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 tabular-nums"
                          />
                        </td>
                        <td
                          className={`p-1 border-r border-slate-200 ${
                            STATUS_CELL_STYLE[row.status]
                          }`}
                        >
                          <select
                            value={row.status}
                            onChange={(e) =>
                              updateRow(row.id, { status: e.target.value as ItineraryStatus })
                            }
                            aria-label={`Status jadwal ${rNum}`}
                            className="w-full px-1.5 py-1 text-xs font-semibold bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={row.catatan}
                            onChange={(e) => updateRow(row.id, { catatan: e.target.value })}
                            placeholder="Tambah tips..."
                            aria-label={`Catatan jadwal ${rNum}`}
                            className="w-full px-2 py-1 text-xs text-slate-600 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </td>
                        <td className="p-1 text-center">
                          <button
                            type="button"
                            onClick={() => deleteRow(row.id)}
                            aria-label={`Hapus jadwal ${row.aktivitas}`}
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
                <tr className="border-t-2 border-amber-200 bg-amber-50 font-bold text-slate-900">
                  <td className="py-2.5 px-2 text-center font-mono text-[11px] text-amber-800 border-r border-amber-200">
                    &Sigma;
                  </td>
                  <td colSpan={6} className="py-2.5 px-3 border-r border-amber-200">
                    Total Estimasi Biaya ({visibleRows.length} aktivitas)
                  </td>
                  <td
                    onClick={() =>
                      onSelectCell({
                        sheet: 'Itinerary',
                        ref: `G${rows.length + 2}`,
                        formula: `=SUM(G2:G${rows.length + 1})`,
                        displayValue: formatRp(totalEstimated),
                      })
                    }
                    className="py-2.5 px-3 text-right font-mono text-amber-900 border-r border-amber-200 tabular-nums cursor-pointer"
                  >
                    {formatRp(totalEstimated)}
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        /* Colorful Day-by-Day Visual Cards Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(dayFilter === 'Semua' ? ITIN_DAYS : [dayFilter]).map((day) => {
            const dayItems = rows.filter((r) => r.hari === day);
            const dayCost = dayItems.reduce((s, r) => s + r.estimasiBiaya, 0);
            const theme = DAY_THEME[day];

            return (
              <div
                key={day}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className={`${theme.headerBg} text-white px-5 py-3.5 flex items-center justify-between`}>
                  <div>
                    <h3 className="font-display font-bold text-base">{day}</h3>
                    <div className="text-xs opacity-90">
                      {dayItems[0]?.tanggal ? formatDateShort(dayItems[0].tanggal) : 'Jadwal Jogja'} ·{' '}
                      {dayItems.length} Aktivitas
                    </div>
                  </div>
                  <div className="font-mono text-sm font-bold tabular-nums">
                    {formatRp(dayCost)}
                  </div>
                </div>

                <div className="divide-y divide-slate-100 flex-1">
                  {dayItems.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Belum ada agenda untuk {day}.
                    </div>
                  ) : (
                    dayItems.map((item) => (
                      <div key={item.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono font-semibold text-slate-700 tabular-nums">
                                {item.waktu}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-amber-600" aria-hidden="true" />
                                {item.lokasi}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.transportasi}</span>
                            </div>
                            <div className="font-display font-semibold text-sm text-slate-900">
                              {item.aktivitas}
                            </div>
                            {item.catatan && (
                              <p className="text-xs text-slate-600 leading-relaxed">{item.catatan}</p>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            <div className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                              {formatRp(item.estimasiBiaya)}
                            </div>
                            <div
                              className={`mt-1 px-2 py-0.5 text-[11px] font-semibold rounded ${
                                STATUS_CELL_STYLE[item.status]
                              }`}
                            >
                              {item.status}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
