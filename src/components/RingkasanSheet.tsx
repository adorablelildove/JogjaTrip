import React, { useState } from 'react';
import { ArrowRight, MapPin, Wallet, Hotel, CheckSquare, CalendarDays } from 'lucide-react';
import { JOGJA_BANNER_IMAGE } from '../data/defaultJogjaTrip';
import { BudgetTarget, SelectedCellInfo, SheetTabId, TripDayLabel, TripWorkbook } from '../types/trip';
import { formatDateShort, formatRp, parseNumberInput } from '../utils/formatters';

interface RingkasanSheetProps {
  workbook: TripWorkbook;
  onUpdateBudgetTargets: (targets: BudgetTarget[]) => void;
  onNavigateTab: (tab: SheetTabId) => void;
  onSelectCell: (cell: SelectedCellInfo) => void;
}

const CATEGORY_COLORS: Record<
  BudgetTarget['kategori'],
  { bar: string; bg: string; text: string; dot: string }
> = {
  Akomodasi: { bar: 'bg-blue-600', bg: 'bg-blue-50', text: 'text-blue-800', dot: 'bg-blue-600' },
  Transportasi: { bar: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-800', dot: 'bg-amber-500' },
  Kuliner: { bar: 'bg-rose-500', bg: 'bg-rose-50', text: 'text-rose-800', dot: 'bg-rose-500' },
  'Tiket Wisata': { bar: 'bg-emerald-600', bg: 'bg-emerald-50', text: 'text-emerald-800', dot: 'bg-emerald-600' },
  'Oleh-oleh': { bar: 'bg-violet-600', bg: 'bg-violet-50', text: 'text-violet-800', dot: 'bg-violet-600' },
  Lainnya: { bar: 'bg-slate-600', bg: 'bg-slate-100', text: 'text-slate-800', dot: 'bg-slate-600' },
};

const DAYS_ORDER: TripDayLabel[] = ['Pra-Trip', 'Hari 1', 'Hari 2', 'Hari 3', 'Hari 4'];

export const RingkasanSheet: React.FC<RingkasanSheetProps> = ({
  workbook,
  onUpdateBudgetTargets,
  onNavigateTab,
  onSelectCell,
}) => {
  const [imgError, setImgError] = useState(false);

  const totalPemasukan = workbook.cashflow
    .filter((c) => c.tipe === 'Pemasukan')
    .reduce((sum, c) => sum + c.nominal, 0);

  const totalPengeluaran = workbook.cashflow
    .filter((c) => c.tipe === 'Pengeluaran')
    .reduce((sum, c) => sum + c.nominal, 0);

  const sisaSaldo = totalPemasukan - totalPengeluaran;
  const perOrangAktual = Math.round(totalPengeluaran / Math.max(1, workbook.meta.jumlahOrang));

  const totalBookingHarga = workbook.bookings.reduce((sum, b) => sum + b.totalHarga, 0);
  const totalBookingPaid = workbook.bookings.reduce((sum, b) => sum + b.sudahDibayar, 0);
  const sisaTagihanBooking = Math.max(0, totalBookingHarga - totalBookingPaid);

  const totalRencanaBudget = workbook.budgetTargets.reduce((sum, b) => sum + b.rencana, 0);

  const checklistDone = workbook.checklist.filter((c) => c.selesai).length;
  const checklistTotal = workbook.checklist.length;

  // Daily spending breakdown
  const dailyTotals = DAYS_ORDER.map((day) => {
    const keluar = workbook.cashflow
      .filter((c) => c.hari === day && c.tipe === 'Pengeluaran')
      .reduce((s, c) => s + c.nominal, 0);
    const masuk = workbook.cashflow
      .filter((c) => c.hari === day && c.tipe === 'Pemasukan')
      .reduce((s, c) => s + c.nominal, 0);
    return { day, keluar, masuk };
  });

  const maxDailyValue = Math.max(1, ...dailyTotals.map((d) => Math.max(d.keluar, d.masuk)));

  const handleBudgetTargetChange = (idx: number, raw: string) => {
    const val = Math.max(0, parseNumberInput(raw));
    const next = workbook.budgetTargets.map((t, i) => (i === idx ? { ...t, rencana: val } : t));
    onUpdateBudgetTargets(next);
  };

  return (
    <div className="space-y-6">
      {/* Split Hero Strip (Equal Height Columns) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>Yogyakarta Trip Workbook</span>
              <span aria-hidden="true">·</span>
              <span>
                {formatDateShort(workbook.meta.tanggalMulai)} –{' '}
                {formatDateShort(workbook.meta.tanggalSelesai)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{workbook.meta.jumlahOrang} Traveler</span>
              <span aria-hidden="true">·</span>
              <span>Dari {workbook.meta.kotaAsal}</span>
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 text-balance">
              {workbook.meta.judul}
            </h1>

            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Pusat kendali cashflow, itinerary 4 hari 3 malam, serta catatan booking hotel dan kendaraan. Klik sel angka mana saja untuk langsung mengubah rencana budget, atau buka tab di bawah untuk mencatat transaksi.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('cashflow')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wallet className="w-4 h-4" aria-hidden="true" />
              <span>Catat Cashflow</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('itinerary')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              <span>Lihat Itinerary ({workbook.itinerary.length} Agenda)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('booking')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Hotel className="w-4 h-4" aria-hidden="true" />
              <span>Cek Booking ({workbook.bookings.length})</span>
            </button>
          </div>
        </div>

        {/* Visual Banner Column */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden relative min-h-[220px]">
          {!imgError ? (
            <img
              src={JOGJA_BANNER_IMAGE}
              alt="Ilustrasi wisata Yogyakarta: Tugu Jogja, Candi Prambanan, dan Gunung Merapi"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-emerald-600 via-amber-500 to-rose-500 flex flex-col items-center justify-center p-6 text-white text-center">
              <MapPin className="w-10 h-10 mb-2" aria-hidden="true" />
              <div className="font-display font-bold text-xl">Daerah Istimewa Yogyakarta</div>
              <div className="text-xs opacity-90 mt-1">Tugu · Malioboro · Merapi · Prambanan · Gunungkidul</div>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4 text-white">
            <div className="text-xs font-medium text-amber-200">Rute Utama</div>
            <div className="font-display font-bold text-sm">
              Kota Jogja · Kaliurang Merapi · Prambanan · Pantai Gunungkidul
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() =>
            onSelectCell({
              sheet: 'Ringkasan',
              ref: 'B5',
              formula: '=SUMIF(Cashflow!C2:C100,"Pemasukan",Cashflow!G2:G100)',
              displayValue: formatRp(totalPemasukan),
            })
          }
          className="bg-white border border-slate-200 rounded-xl p-5 cursor-pointer hover:border-emerald-300 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Dana Masuk</span>
            <span className="text-emerald-700 font-semibold">Cashflow</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {formatRp(totalPemasukan)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Target budget: {formatRp(totalRencanaBudget)}
          </div>
        </div>

        <div
          onClick={() =>
            onSelectCell({
              sheet: 'Ringkasan',
              ref: 'B6',
              formula: '=SUMIF(Cashflow!C2:C100,"Pengeluaran",Cashflow!G2:G100)',
              displayValue: formatRp(totalPengeluaran),
            })
          }
          className="bg-white border border-slate-200 rounded-xl p-5 cursor-pointer hover:border-rose-300 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Pengeluaran</span>
            <span className="text-rose-700 font-semibold">Aktual</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-rose-600 tabular-nums">
            {formatRp(totalPengeluaran)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Rata-rata {formatRp(perOrangAktual)} / orang
          </div>
        </div>

        <div
          onClick={() =>
            onSelectCell({
              sheet: 'Ringkasan',
              ref: 'B7',
              formula: '=B5-B6',
              displayValue: formatRp(sisaSaldo),
            })
          }
          className="bg-white border border-slate-200 rounded-xl p-5 cursor-pointer hover:border-teal-300 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Sisa Saldo Cashflow</span>
            <span
              className={`font-semibold ${
                sisaSaldo >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {sisaSaldo >= 0 ? 'Saldo Aman' : 'Minus / Over'}
            </span>
          </div>
          <div
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              sisaSaldo >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatRp(sisaSaldo)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {totalPemasukan > 0
              ? `${Math.round((totalPengeluaran / totalPemasukan) * 100)}% dana sudah terpakai`
              : 'Belum ada dana masuk'}
          </div>
        </div>

        <div
          onClick={() =>
            onSelectCell({
              sheet: 'Ringkasan',
              ref: 'B8',
              formula: '=SUM(Booking!I2:I50)',
              displayValue: formatRp(sisaTagihanBooking),
            })
          }
          className="bg-white border border-slate-200 rounded-xl p-5 cursor-pointer hover:border-blue-300 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Sisa Tagihan Booking</span>
            <span className="text-blue-700 font-semibold">Hotel & Sewa</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-blue-700 tabular-nums">
            {formatRp(sisaTagihanBooking)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Sudah dibayar {formatRp(totalBookingPaid)} dari {formatRp(totalBookingHarga)}
          </div>
        </div>
      </section>

      {/* Main Analytics Grid: Budget Table + Daily Cashflow Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Budget Plan vs Realisasi Spreadsheet Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Alokasi Budget vs Realisasi Cashflow
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik kolom Rencana Budget untuk mengubah target pengeluaran per kategori.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('cashflow')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Detail Cashflow</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-emerald-600 text-white text-xs font-semibold">
                  <th className="py-2.5 px-3 text-left border-r border-emerald-500">Kategori</th>
                  <th className="py-2.5 px-3 text-right border-r border-emerald-500">
                    Rencana Budget (Rp)
                  </th>
                  <th className="py-2.5 px-3 text-right border-r border-emerald-500">
                    Realisasi (Rp)
                  </th>
                  <th className="py-2.5 px-3 text-right border-r border-emerald-500">Sisa (Rp)</th>
                  <th className="py-2.5 px-3 text-left min-w-[120px]">Serapan</th>
                </tr>
              </thead>
              <tbody>
                {workbook.budgetTargets.map((target, idx) => {
                  const actual = workbook.cashflow
                    .filter((c) => c.tipe === 'Pengeluaran' && c.kategori === target.kategori)
                    .reduce((s, c) => s + c.nominal, 0);
                  const diff = target.rencana - actual;
                  const pct = target.rencana > 0 ? Math.min(100, Math.round((actual / target.rencana) * 100)) : 0;
                  const colors = CATEGORY_COLORS[target.kategori];
                  const rowNum = 11 + idx;

                  return (
                    <tr
                      key={target.kategori}
                      className="border-t border-slate-200 hover:bg-slate-50/80 transition-colors"
                    >
                      <td className={`py-2.5 px-3 font-medium ${colors.bg} ${colors.text} border-r border-slate-200`}>
                        {target.kategori}
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Ringkasan',
                            ref: `B${rowNum}`,
                            formula: String(target.rencana),
                            displayValue: formatRp(target.rencana),
                          })
                        }
                        className="py-1.5 px-3 text-right border-r border-slate-200 bg-amber-50/30"
                      >
                        <input
                          type="text"
                          value={target.rencana.toLocaleString('id-ID')}
                          onChange={(e) => handleBudgetTargetChange(idx, e.target.value)}
                          aria-label={`Rencana budget ${target.kategori}`}
                          className="w-full text-right font-mono text-xs sm:text-sm font-medium text-slate-900 bg-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded px-1.5 py-1 tabular-nums"
                        />
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Ringkasan',
                            ref: `C${rowNum}`,
                            formula: `=SUMIFS(Cashflow!G:G,Cashflow!D:D,"${target.kategori}",Cashflow!C:C,"Pengeluaran")`,
                            displayValue: formatRp(actual),
                          })
                        }
                        className="py-2.5 px-3 text-right font-mono text-xs sm:text-sm text-slate-800 border-r border-slate-200 tabular-nums cursor-pointer"
                      >
                        {formatRp(actual)}
                      </td>
                      <td
                        onClick={() =>
                          onSelectCell({
                            sheet: 'Ringkasan',
                            ref: `D${rowNum}`,
                            formula: `=B${rowNum}-C${rowNum}`,
                            displayValue: formatRp(diff),
                          })
                        }
                        className={`py-2.5 px-3 text-right font-mono text-xs sm:text-sm font-semibold border-r border-slate-200 tabular-nums cursor-pointer ${
                          diff >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {formatRp(diff)}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${actual > target.rencana ? 'bg-rose-500' : colors.bar}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs text-slate-600 tabular-nums w-9 text-right">
                            {pct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-emerald-200 bg-emerald-50 font-bold text-slate-900">
                  <td className="py-3 px-3 border-r border-emerald-200">TOTAL BUDGET</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums border-r border-emerald-200">
                    {formatRp(totalRencanaBudget)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums border-r border-emerald-200">
                    {formatRp(totalPengeluaran)}
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums border-r border-emerald-200 ${
                      totalRencanaBudget - totalPengeluaran >= 0 ? 'text-emerald-800' : 'text-rose-700'
                    }`}
                  >
                    {formatRp(totalRencanaBudget - totalPengeluaran)}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-emerald-800 tabular-nums">
                    {totalRencanaBudget > 0
                      ? `${Math.round((totalPengeluaran / totalRencanaBudget) * 100)}% terpakai`
                      : '0%'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Daily Cashflow Bar Visual & Quick Status */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Arus Kas per Hari
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbandingan dana masuk vs pengeluaran dari Pra-Trip hingga Hari 4.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-600 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                  Masuk
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
                  Keluar
                </span>
              </div>
            </div>

            <div className="space-y-3.5">
              {dailyTotals.map((d) => {
                const inPct = Math.round((d.masuk / maxDailyValue) * 100);
                const outPct = Math.round((d.keluar / maxDailyValue) * 100);
                return (
                  <div key={d.day} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{d.day}</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {d.masuk > 0 ? `+${formatRp(d.masuk)} / ` : ''}
                        -{formatRp(d.keluar)}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {d.masuk > 0 && (
                        <div className="h-2.5 bg-slate-100 rounded overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded"
                            style={{ width: `${Math.max(4, inPct)}%` }}
                          />
                        </div>
                      )}
                      <div className="h-2.5 bg-slate-100 rounded overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded"
                          style={{ width: `${d.keluar > 0 ? Math.max(4, outPct) : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Checklist & Booking Quick Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-violet-600" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Kesiapan Perlengkapan
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('checklist')}
                className="text-xs font-semibold text-violet-700 hover:text-violet-800 cursor-pointer"
              >
                Buka Checklist
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-600 rounded-full"
                  style={{
                    width: `${
                      checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0
                    }%`,
                  }}
                />
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                {checklistDone}/{checklistTotal} Siap
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-emerald-50 text-emerald-800 rounded-lg py-2 px-2">
                <div className="font-mono font-bold text-base tabular-nums">
                  {workbook.bookings.filter((b) => b.statusBayar === 'Lunas').length}
                </div>
                <div>Booking Lunas</div>
              </div>
              <div className="bg-amber-50 text-amber-800 rounded-lg py-2 px-2">
                <div className="font-mono font-bold text-base tabular-nums">
                  {workbook.bookings.filter((b) => b.statusBayar === 'DP').length}
                </div>
                <div>Baru DP</div>
              </div>
              <div className="bg-rose-50 text-rose-800 rounded-lg py-2 px-2">
                <div className="font-mono font-bold text-base tabular-nums">
                  {workbook.bookings.filter((b) => b.statusBayar === 'Belum Bayar').length}
                </div>
                <div>Belum Bayar</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
