import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import {
  CashflowCategory,
  CashflowRow,
  CashflowType,
  PaymentMethod,
  SelectedCellInfo,
  TripDayLabel,
} from '../types/trip';
import { formatRp, parseNumberInput } from '../utils/formatters';

interface CashflowSheetProps {
  rows: CashflowRow[];
  onChangeRows: (rows: CashflowRow[]) => void;
  onSelectCell: (cell: SelectedCellInfo) => void;
}

const DAYS: TripDayLabel[] = ['Pra-Trip', 'Hari 1', 'Hari 2', 'Hari 3', 'Hari 4'];
const CATEGORIES: CashflowCategory[] = [
  'Budget/Dana',
  'Akomodasi',
  'Transportasi',
  'Kuliner',
  'Tiket Wisata',
  'Oleh-oleh',
  'Lainnya',
];
const METHODS: PaymentMethod[] = ['QRIS', 'Transfer Bank', 'Cash', 'E-Wallet', 'Kartu Kredit'];

const CATEGORY_CELL_STYLES: Record<CashflowCategory, string> = {
  'Budget/Dana': 'bg-emerald-50 text-emerald-900',
  Akomodasi: 'bg-blue-50 text-blue-900',
  Transportasi: 'bg-amber-50 text-amber-900',
  Kuliner: 'bg-rose-50 text-rose-900',
  'Tiket Wisata': 'bg-teal-50 text-teal-900',
  'Oleh-oleh': 'bg-violet-50 text-violet-900',
  Lainnya: 'bg-slate-100 text-slate-800',
};

export const CashflowSheet: React.FC<CashflowSheetProps> = ({
  rows,
  onChangeRows,
  onSelectCell,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'Semua' | CashflowType>('Semua');
  const [catFilter, setCatFilter] = useState<'Semua' | CashflowCategory>('Semua');

  // Compute running balance across full ordered list
  const rowsWithBalance = useMemo(() => {
    let running = 0;
    return rows.map((row, index) => {
      running += row.tipe === 'Pemasukan' ? row.nominal : -row.nominal;
      return { ...row, sheetRowNumber: index + 2, runningBalance: running };
    });
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rowsWithBalance.filter((row) => {
      if (typeFilter !== 'Semua' && row.tipe !== typeFilter) return false;
      if (catFilter !== 'Semua' && row.kategori !== catFilter) return false;
      if (q && !row.keterangan.toLowerCase().includes(q) && !row.kategori.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [rowsWithBalance, search, typeFilter, catFilter]);

  const totalPemasukan = rows
    .filter((r) => r.tipe === 'Pemasukan')
    .reduce((sum, r) => sum + r.nominal, 0);
  const totalPengeluaran = rows
    .filter((r) => r.tipe === 'Pengeluaran')
    .reduce((sum, r) => sum + r.nominal, 0);
  const saldoAkhir = totalPemasukan - totalPengeluaran;

  const updateRow = (id: string, patch: Partial<CashflowRow>) => {
    onChangeRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = (defaultType: CashflowType = 'Pengeluaran') => {
    const today = new Date().toISOString().slice(0, 10);
    const newRow: CashflowRow = {
      id: `cf-${Date.now()}`,
      tanggal: rows[rows.length - 1]?.tanggal || today,
      hari: 'Hari 1',
      tipe: defaultType,
      kategori: defaultType === 'Pemasukan' ? 'Budget/Dana' : 'Kuliner',
      keterangan: defaultType === 'Pemasukan' ? 'Dana Tambahan Trip' : 'Transaksi Baru',
      metode: 'QRIS',
      nominal: 0,
    };
    onChangeRows([...rows, newRow]);
  };

  const deleteRow = (id: string) => {
    onChangeRows(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Sheet Header & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari transaksi / keterangan..."
              aria-label="Cari transaksi cashflow"
              className="pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-emerald-600 focus:outline-none w-56 sm:w-64"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['Semua', 'Pemasukan', 'Pengeluaran'] as const).map((tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setTypeFilter(tp)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  typeFilter === tp
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tp}
              </button>
            ))}
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'Semua' | CashflowCategory)}
            aria-label="Filter kategori cashflow"
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:border-emerald-600 focus:outline-none cursor-pointer"
          >
            <option value="Semua">Semua Kategori</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addRow('Pemasukan')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Dana Masuk</span>
          </button>
          <button
            type="button"
            onClick={() => addRow('Pengeluaran')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Pengeluaran</span>
          </button>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto sheet-scroll">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[980px]">
            <thead>
              {/* Excel Column Letters Row */}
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
                <th className="w-10 py-1 px-2 text-center" />
              </tr>
              {/* Colorful Field Header Row */}
              <tr className="bg-emerald-600 text-white text-xs font-semibold">
                <th className="py-2.5 px-2 text-center bg-emerald-700 border-r border-emerald-500 font-mono">
                  1
                </th>
                <th className="py-2.5 px-3 text-left border-r border-emerald-500 w-32">Tanggal</th>
                <th className="py-2.5 px-3 text-left border-r border-emerald-500 w-24">Hari</th>
                <th className="py-2.5 px-3 text-left border-r border-emerald-500 w-32">Tipe</th>
                <th className="py-2.5 px-3 text-left border-r border-emerald-500 w-36">Kategori</th>
                <th className="py-2.5 px-3 text-left border-r border-emerald-500 min-w-[240px]">
                  Keterangan
                </th>
                <th className="py-2.5 px-3 text-left border-r border-emerald-500 w-32">Metode</th>
                <th className="py-2.5 px-3 text-right border-r border-emerald-500 w-36">
                  Nominal (Rp)
                </th>
                <th className="py-2.5 px-3 text-right border-r border-emerald-500 w-40">
                  Saldo Berjalan
                </th>
                <th className="py-2.5 px-2 text-center w-10" aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 px-4 text-center text-slate-500">
                    <p className="font-medium text-slate-700">
                      Tidak ada baris cashflow yang cocok.
                    </p>
                    <p className="text-xs mt-1">
                      Ubah kata kunci pencarian atau tambah transaksi baru.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const isIncome = row.tipe === 'Pemasukan';
                  const rNum = row.sheetRowNumber;
                  const balanceFormula =
                    rNum === 2
                      ? '=IF(C2="Pemasukan",G2,-G2)'
                      : `=H${rNum - 1}+IF(C${rNum}="Pemasukan",G${rNum},-G${rNum})`;

                  return (
                    <tr
                      key={row.id}
                      className="border-t border-slate-200 hover:bg-emerald-50/30 transition-colors"
                    >
                      <td className="py-1.5 px-2 text-center font-mono text-[11px] text-slate-500 bg-slate-50 border-r border-slate-200 select-none">
                        {rNum}
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `A${rNum}`,
                            formula: row.tanggal,
                            displayValue: row.tanggal,
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <input
                          type="date"
                          value={row.tanggal}
                          onChange={(e) => updateRow(row.id, { tanggal: e.target.value })}
                          aria-label={`Tanggal baris ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 tabular-nums"
                        />
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `B${rNum}`,
                            formula: row.hari,
                            displayValue: row.hari,
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <select
                          value={row.hari}
                          onChange={(e) =>
                            updateRow(row.id, { hari: e.target.value as TripDayLabel })
                          }
                          aria-label={`Hari baris ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                        >
                          {DAYS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `C${rNum}`,
                            formula: row.tipe,
                            displayValue: row.tipe,
                          })
                        }
                        className={`p-1 border-r border-slate-200 ${
                          isIncome ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                        }`}
                      >
                        <select
                          value={row.tipe}
                          onChange={(e) =>
                            updateRow(row.id, { tipe: e.target.value as CashflowType })
                          }
                          aria-label={`Tipe baris ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs font-semibold bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                        >
                          <option value="Pemasukan">Pemasukan</option>
                          <option value="Pengeluaran">Pengeluaran</option>
                        </select>
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `D${rNum}`,
                            formula: row.kategori,
                            displayValue: row.kategori,
                          })
                        }
                        className={`p-1 border-r border-slate-200 ${
                          CATEGORY_CELL_STYLES[row.kategori]
                        }`}
                      >
                        <select
                          value={row.kategori}
                          onChange={(e) =>
                            updateRow(row.id, { kategori: e.target.value as CashflowCategory })
                          }
                          aria-label={`Kategori baris ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs font-medium bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `E${rNum}`,
                            formula: row.keterangan,
                            displayValue: row.keterangan,
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <input
                          type="text"
                          value={row.keterangan}
                          onChange={(e) => updateRow(row.id, { keterangan: e.target.value })}
                          aria-label={`Keterangan baris ${rNum}`}
                          className="w-full px-2 py-1 text-xs sm:text-sm text-slate-900 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `F${rNum}`,
                            formula: row.metode,
                            displayValue: row.metode,
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <select
                          value={row.metode}
                          onChange={(e) =>
                            updateRow(row.id, { metode: e.target.value as PaymentMethod })
                          }
                          aria-label={`Metode baris ${rNum}`}
                          className="w-full px-1.5 py-1 text-xs text-slate-700 bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                        >
                          {METHODS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `G${rNum}`,
                            formula: String(row.nominal),
                            displayValue: formatRp(row.nominal),
                          })
                        }
                        className="p-1 border-r border-slate-200"
                      >
                        <input
                          type="text"
                          value={row.nominal.toLocaleString('id-ID')}
                          onChange={(e) =>
                            updateRow(row.id, { nominal: Math.max(0, parseNumberInput(e.target.value)) })
                          }
                          aria-label={`Nominal baris ${rNum}`}
                          className={`w-full px-2 py-1 text-right font-mono text-xs sm:text-sm font-semibold bg-transparent rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 tabular-nums ${
                            isIncome ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        />
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Cashflow',
                            ref: `H${rNum}`,
                            formula: balanceFormula,
                            displayValue: formatRp(row.runningBalance),
                          })
                        }
                        className={`py-1.5 px-3 text-right font-mono text-xs sm:text-sm font-semibold border-r border-slate-200 tabular-nums cursor-pointer ${
                          row.runningBalance >= 0 ? 'text-slate-900' : 'text-rose-700 bg-rose-50/60'
                        }`}
                      >
                        {formatRp(row.runningBalance)}
                      </td>
                      <td className="p-1 text-center">
                        <button
                          type="button"
                          onClick={() => deleteRow(row.id)}
                          aria-label={`Hapus transaksi ${row.keterangan}`}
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
              <tr className="border-t-2 border-emerald-200 bg-emerald-50/80 text-xs sm:text-sm font-bold">
                <td className="py-2.5 px-2 text-center font-mono text-[11px] text-emerald-700 border-r border-emerald-200">
                  &Sigma;
                </td>
                <td colSpan={6} className="py-2.5 px-3 text-slate-800 border-r border-emerald-200">
                  REKAP TOTAL ({rows.length} transaksi) · Masuk:{' '}
                  <span className="font-mono text-emerald-700 tabular-nums">
                    {formatRp(totalPemasukan)}
                  </span>{' '}
                  · Keluar:{' '}
                  <span className="font-mono text-rose-700 tabular-nums">
                    {formatRp(totalPengeluaran)}
                  </span>
                </td>
                <td
                  onClick={() =>
                    onSelectCell({
                      sheet: 'Cashflow',
                      ref: `G${rows.length + 2}`,
                      formula: `=SUMIF(C2:C${rows.length + 1},"Pemasukan",G2:G${rows.length + 1})-SUMIF(C2:C${rows.length + 1},"Pengeluaran",G2:G${rows.length + 1})`,
                      displayValue: formatRp(saldoAkhir),
                    })
                  }
                  className="py-2.5 px-3 text-right font-mono text-slate-700 border-r border-emerald-200 tabular-nums cursor-pointer"
                >
                  Saldo Akhir
                </td>
                <td
                  className={`py-2.5 px-3 text-right font-mono tabular-nums border-r border-emerald-200 ${
                    saldoAkhir >= 0 ? 'text-emerald-800' : 'text-rose-700'
                  }`}
                >
                  {formatRp(saldoAkhir)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
