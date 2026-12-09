import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import {
  ChecklistCategory,
  ChecklistPriority,
  ChecklistRow,
  SelectedCellInfo,
} from '../types/trip';

interface ChecklistSheetProps {
  rows: ChecklistRow[];
  onChangeRows: (rows: ChecklistRow[]) => void;
  onSelectCell: (cell: SelectedCellInfo) => void;
}

const CHECK_CATS: ChecklistCategory[] = [
  'Dokumen & Tiket',
  'Pakaian & Outdoor',
  'Elektronik',
  'Kesehatan & Toiletries',
];

const PRIORITIES: ChecklistPriority[] = ['Wajib', 'Penting', 'Opsional'];

const PRIO_CELL_STYLE: Record<ChecklistPriority, string> = {
  Wajib: 'bg-rose-50 text-rose-800',
  Penting: 'bg-amber-50 text-amber-800',
  Opsional: 'bg-blue-50 text-blue-800',
};

export const ChecklistSheet: React.FC<ChecklistSheetProps> = ({
  rows,
  onChangeRows,
  onSelectCell,
}) => {
  const [catFilter, setCatFilter] = useState<'Semua' | ChecklistCategory>('Semua');

  const indexedRows = useMemo(
    () => rows.map((row, idx) => ({ ...row, sheetRowNumber: idx + 2 })),
    [rows]
  );

  const visibleRows = useMemo(() => {
    if (catFilter === 'Semua') return indexedRows;
    return indexedRows.filter((r) => r.kategori === catFilter);
  }, [indexedRows, catFilter]);

  const doneCount = rows.filter((r) => r.selesai).length;
  const pct = rows.length > 0 ? Math.round((doneCount / rows.length) * 100) : 0;

  const updateRow = (id: string, patch: Partial<ChecklistRow>) => {
    onChangeRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    const newRow: ChecklistRow = {
      id: `ck-${Date.now()}`,
      kategori: catFilter === 'Semua' ? 'Dokumen & Tiket' : catFilter,
      item: 'Barang Bawaan Baru',
      qty: 1,
      pic: 'Semua',
      prioritas: 'Penting',
      selesai: false,
      catatan: '',
    };
    onChangeRows([...rows, newRow]);
  };

  const deleteRow = (id: string) => {
    onChangeRows(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['Semua', ...CHECK_CATS] as const).map((cat) => (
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

          <div className="flex items-center gap-2.5 text-xs">
            <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-violet-600 rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <span className="font-mono font-semibold text-violet-800 tabular-nums">
              {doneCount}/{rows.length} ({pct}%)
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tambah Item</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto sheet-scroll">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[920px]">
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
                <th className="w-10 py-1 px-2 text-center" />
              </tr>
              <tr className="bg-violet-600 text-white text-xs font-semibold">
                <th className="py-2.5 px-2 text-center bg-violet-700 border-r border-violet-500 font-mono">
                  1
                </th>
                <th className="py-2.5 px-3 text-center border-r border-violet-500 w-16">Siap</th>
                <th className="py-2.5 px-3 text-left border-r border-violet-500 w-44">Kategori</th>
                <th className="py-2.5 px-3 text-left border-r border-violet-500 min-w-[240px]">
                  Item Perlengkapan / Dokumen
                </th>
                <th className="py-2.5 px-3 text-center border-r border-violet-500 w-20">Qty</th>
                <th className="py-2.5 px-3 text-left border-r border-violet-500 w-36">PIC</th>
                <th className="py-2.5 px-3 text-left border-r border-violet-500 w-28">Prioritas</th>
                <th className="py-2.5 px-3 text-left border-r border-violet-500 min-w-[200px]">
                  Catatan
                </th>
                <th className="py-2.5 px-2 w-10" aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    Belum ada item checklist di kategori ini.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const rNum = row.sheetRowNumber;
                  return (
                    <tr
                      key={row.id}
                      className={`border-t border-slate-200 transition-colors ${
                        row.selesai ? 'bg-slate-50/70' : 'hover:bg-violet-50/30'
                      }`}
                    >
                      <td className="py-1.5 px-2 text-center font-mono text-[11px] text-slate-500 bg-slate-50 border-r border-slate-200 select-none">
                        {rNum}
                      </td>
                      <td className="p-1 border-r border-slate-200 text-center">
                        <button
                          type="button"
                          onClick={() => updateRow(row.id, { selesai: !row.selesai })}
                          aria-label={`Tandai ${row.item} ${row.selesai ? 'belum' : 'siap'}`}
                          className={`w-6 h-6 rounded inline-flex items-center justify-center border transition-colors cursor-pointer ${
                            row.selesai
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-300 text-transparent hover:border-violet-500'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                      <td className="p-1 border-r border-slate-200 bg-violet-50/60 text-violet-900">
                        <select
                          value={row.kategori}
                          onChange={(e) =>
                            updateRow(row.id, { kategori: e.target.value as ChecklistCategory })
                          }
                          aria-label={`Kategori checklist ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs font-medium bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
                        >
                          {CHECK_CATS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Checklist',
                            ref: `C${rNum}`,
                            formula: row.item,
                            displayValue: row.item,
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <input
                          type="text"
                          value={row.item}
                          onChange={(e) => updateRow(row.id, { item: e.target.value })}
                          aria-label={`Nama item checklist ${rNum}`}
                          className={`w-full px-2 py-1 font-medium bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 ${
                            row.selesai ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        />
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="number"
                          min={1}
                          value={row.qty}
                          onChange={(e) =>
                            updateRow(row.id, { qty: Math.max(1, Number(e.target.value) || 1) })
                          }
                          aria-label={`Jumlah item ${rNum}`}
                          className="w-full px-2 py-1 text-center font-mono text-slate-800 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 tabular-nums"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="text"
                          value={row.pic}
                          onChange={(e) => updateRow(row.id, { pic: e.target.value })}
                          aria-label={`PIC item ${rNum}`}
                          className="w-full px-2 py-1 text-slate-700 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                      </td>
                      <td className={`p-1 border-r border-slate-200 ${PRIO_CELL_STYLE[row.prioritas]}`}>
                        <select
                          value={row.prioritas}
                          onChange={(e) =>
                            updateRow(row.id, { prioritas: e.target.value as ChecklistPriority })
                          }
                          aria-label={`Prioritas item ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs font-semibold bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {p}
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
                          aria-label={`Catatan item ${rNum}`}
                          className="w-full px-2 py-1 text-xs text-slate-600 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                      </td>
                      <td className="p-1 text-center">
                        <button
                          type="button"
                          onClick={() => deleteRow(row.id)}
                          aria-label={`Hapus item ${row.item}`}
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
          </table>
        </div>
      </div>
    </div>
  );
};
