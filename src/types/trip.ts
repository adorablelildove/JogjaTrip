export type SheetTabId = 'ringkasan' | 'cashflow' | 'itinerary' | 'booking' | 'checklist';

export type CashflowType = 'Pemasukan' | 'Pengeluaran';

export type CashflowCategory =
  | 'Budget/Dana'
  | 'Akomodasi'
  | 'Transportasi'
  | 'Kuliner'
  | 'Tiket Wisata'
  | 'Oleh-oleh'
  | 'Lainnya';

export type PaymentMethod = 'QRIS' | 'Transfer Bank' | 'Cash' | 'E-Wallet' | 'Kartu Kredit';

export type TripDayLabel = 'Pra-Trip' | 'Hari 1' | 'Hari 2' | 'Hari 3' | 'Hari 4';

export interface CashflowRow {
  id: string;
  tanggal: string;
  hari: TripDayLabel;
  tipe: CashflowType;
  kategori: CashflowCategory;
  keterangan: string;
  metode: PaymentMethod;
  nominal: number;
}

export type ItineraryStatus = 'Terjadwal' | 'Selesai' | 'Opsional' | 'Dibatalkan';

export interface ItineraryRow {
  id: string;
  hari: 'Hari 1' | 'Hari 2' | 'Hari 3' | 'Hari 4';
  tanggal: string;
  waktu: string;
  aktivitas: string;
  lokasi: string;
  transportasi: string;
  estimasiBiaya: number;
  status: ItineraryStatus;
  catatan: string;
}

export type BookingCategory =
  | 'Hotel / Penginapan'
  | 'Sewa Kendaraan'
  | 'Tiket Kereta / Pesawat'
  | 'Tur / Aktivitas';

export type BookingPaymentStatus = 'Lunas' | 'DP' | 'Belum Bayar';

export interface BookingRow {
  id: string;
  kategori: BookingCategory;
  namaLayanan: string;
  kodeBooking: string;
  kontakVendor: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  totalHarga: number;
  sudahDibayar: number;
  statusBayar: BookingPaymentStatus;
  catatan: string;
  syncedToCashflow?: boolean;
}

export type ChecklistCategory =
  | 'Dokumen & Tiket'
  | 'Pakaian & Outdoor'
  | 'Elektronik'
  | 'Kesehatan & Toiletries';

export type ChecklistPriority = 'Wajib' | 'Penting' | 'Opsional';

export interface ChecklistRow {
  id: string;
  kategori: ChecklistCategory;
  item: string;
  qty: number;
  pic: string;
  prioritas: ChecklistPriority;
  selesai: boolean;
  catatan: string;
}

export interface BudgetTarget {
  kategori: Exclude<CashflowCategory, 'Budget/Dana'>;
  rencana: number;
}

export interface TripMeta {
  judul: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  jumlahOrang: number;
  kotaAsal: string;
}

export interface TripWorkbook {
  meta: TripMeta;
  budgetTargets: BudgetTarget[];
  cashflow: CashflowRow[];
  itinerary: ItineraryRow[];
  bookings: BookingRow[];
  checklist: ChecklistRow[];
}

export interface SelectedCellInfo {
  sheet: string;
  ref: string;
  formula: string;
  displayValue: string;
}
