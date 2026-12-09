import JSZip from 'jszip';
import { TripWorkbook } from '../types/trip';

/**
 * Generates a colorful, formula-powered OOXML (.xlsx) workbook
 * compatible with Google Sheets (File -> Import / Open with Google Sheets)
 * and Microsoft Excel.
 */

interface CellSpec {
  value: string | number;
  formula?: string;
  style: number;
}

interface SheetSpec {
  name: string;
  tabColorRgb: string;
  colWidths: number[];
  rows: CellSpec[][];
  freezeHeaderRow?: boolean;
}

// Style indices matching xl/styles.xml cellXfs below
const ST = {
  DEFAULT: 0,
  TITLE_BANNER: 1,       // Bold large white on dark emerald
  SUBTITLE_BANNER: 2,    // Italic/muted on soft emerald tint
  HDR_EMERALD: 3,        // Bold white on emerald #059669
  HDR_AMBER: 4,          // Bold white on amber #D97706
  HDR_COBALT: 5,         // Bold white on cobalt #2563EB
  HDR_VIOLET: 6,         // Bold white on violet #7C3AED
  HDR_SLATE: 7,          // Bold white on slate #1E293B
  CELL_TEXT: 8,          // Thin border, left align
  CELL_TEXT_ZEBRA: 9,    // Thin border, light gray fill
  CELL_CENTER: 10,       // Thin border, center align
  CELL_RP: 11,           // Thin border, Rp #,##0, right align
  CELL_RP_ZEBRA: 12,     // Thin border, Rp #,##0, light gray fill
  CELL_RP_BOLD: 13,      // Bold Rp #,##0 on soft emerald total row
  CELL_TOTAL_LABEL: 14,  // Bold left on soft emerald total row
  BADGE_GREEN: 15,       // Soft green fill + dark green bold text
  BADGE_RED: 16,         // Soft rose fill + dark red bold text
  BADGE_AMBER: 17,       // Soft amber fill + dark amber bold text
  BADGE_BLUE: 18,        // Soft blue fill + dark blue bold text
  BADGE_VIOLET: 19,      // Soft violet fill + dark violet bold text
  CELL_NUM_CENTER: 20,   // Integer centered
};

function escXml(val: string | number): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colRef(colIdx: number): string {
  let n = colIdx + 1;
  let s = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function buildStylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1">
    <numFmt numFmtId="164" formatCode="&quot;Rp &quot;#,##0"/>
  </numFmts>
  <fonts count="10">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF065F46"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF9F1239"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF92400E"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF1E40AF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF5B21B6"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF064E3B"/><name val="Calibri"/></font>
  </fonts>
  <fills count="15">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF065F46"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD1FAE5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF059669"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD97706"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF2563EB"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF7C3AED"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E293B"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E6"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDBEAFE"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEDE9FE"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE2E8F0"/></left>
      <right style="thin"><color rgb="FFE2E8F0"/></right>
      <top style="thin"><color rgb="FFE2E8F0"/></top>
      <bottom style="thin"><color rgb="FFE2E8F0"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="21">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="9" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="9" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="9" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="8" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="8" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="12" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="13" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="7" fillId="14" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;
}

function buildWorksheetXml(sheet: SheetSpec): string {
  const colsXml = sheet.colWidths
    .map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`)
    .join('');

  const rowsXml = sheet.rows
    .map((row, rIdx) => {
      const rowNum = rIdx + 1;
      const ht = rIdx === 0 ? 28 : 22;
      const cellsXml = row
        .map((cell, cIdx) => {
          const ref = `${colRef(cIdx)}${rowNum}`;
          if (cell.formula) {
            const cachedVal = typeof cell.value === 'number' ? `<v>${cell.value}</v>` : '';
            return `<c r="${ref}" s="${cell.style}"><f>${escXml(cell.formula)}</f>${cachedVal}</c>`;
          }
          if (typeof cell.value === 'number') {
            return `<c r="${ref}" s="${cell.style}"><v>${cell.value}</v></c>`;
          }
          return `<c r="${ref}" s="${cell.style}" t="inlineStr"><is><t>${escXml(cell.value)}</t></is></c>`;
        })
        .join('');
      return `<row r="${rowNum}" ht="${ht}" customHeight="1">${cellsXml}</row>`;
    })
    .join('');

  const freezePane = sheet.freezeHeaderRow
    ? `<sheetViews><sheetView tabSelected="0" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    : `<sheetViews><sheetView workbookViewId="0"/></sheetViews>`;

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr><tabColor rgb="${sheet.tabColorRgb}"/></sheetPr>
  ${freezePane}
  <sheetFormatPr defaultRowHeight="21"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;
}

function buildSheets(wb: TripWorkbook): SheetSpec[] {
  const cfStartRow = 2;
  const cfEndRow = Math.max(2, wb.cashflow.length + 1);
  const bkStartRow = 2;
  const bkEndRow = Math.max(2, wb.bookings.length + 1);
  const itStartRow = 2;
  const itEndRow = Math.max(2, wb.itinerary.length + 1);

  // 1. CASHFLOW SHEET
  const cashflowHeader: CellSpec[] = [
    { value: 'Tanggal', style: ST.HDR_EMERALD },
    { value: 'Hari', style: ST.HDR_EMERALD },
    { value: 'Tipe', style: ST.HDR_EMERALD },
    { value: 'Kategori', style: ST.HDR_EMERALD },
    { value: 'Keterangan', style: ST.HDR_EMERALD },
    { value: 'Metode', style: ST.HDR_EMERALD },
    { value: 'Nominal (Rp)', style: ST.HDR_EMERALD },
    { value: 'Saldo Berjalan (Rp)', style: ST.HDR_EMERALD },
  ];

  let runningBal = 0;
  const cashflowRows: CellSpec[][] = [cashflowHeader];
  wb.cashflow.forEach((item, idx) => {
    const r = idx + 2;
    const isIncome = item.tipe === 'Pemasukan';
    runningBal += isIncome ? item.nominal : -item.nominal;
    const zebraText = idx % 2 === 1 ? ST.CELL_TEXT_ZEBRA : ST.CELL_TEXT;
    const zebraRp = idx % 2 === 1 ? ST.CELL_RP_ZEBRA : ST.CELL_RP;
    const catStyle =
      item.kategori === 'Budget/Dana'
        ? ST.BADGE_GREEN
        : item.kategori === 'Akomodasi'
          ? ST.BADGE_BLUE
          : item.kategori === 'Transportasi'
            ? ST.BADGE_AMBER
            : item.kategori === 'Kuliner'
              ? ST.BADGE_RED
              : ST.BADGE_VIOLET;
    const formula =
      r === 2
        ? `IF(C2="Pemasukan",G2,-G2)`
        : `H${r - 1}+IF(C${r}="Pemasukan",G${r},-G${r})`;

    cashflowRows.push([
      { value: item.tanggal, style: ST.CELL_CENTER },
      { value: item.hari, style: ST.CELL_CENTER },
      { value: item.tipe, style: isIncome ? ST.BADGE_GREEN : ST.BADGE_RED },
      { value: item.kategori, style: catStyle },
      { value: item.keterangan, style: zebraText },
      { value: item.metode, style: ST.CELL_CENTER },
      { value: item.nominal, style: zebraRp },
      { value: runningBal, formula, style: zebraRp },
    ]);
  });

  const totalIncome = wb.cashflow
    .filter((c) => c.tipe === 'Pemasukan')
    .reduce((a, b) => a + b.nominal, 0);
  const totalExpense = wb.cashflow
    .filter((c) => c.tipe === 'Pengeluaran')
    .reduce((a, b) => a + b.nominal, 0);

  cashflowRows.push([
    { value: 'TOTAL PEMASUKAN', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: 'Total Dana Masuk Trip', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    {
      value: totalIncome,
      formula: `SUMIF(C${cfStartRow}:C${cfEndRow},"Pemasukan",G${cfStartRow}:G${cfEndRow})`,
      style: ST.CELL_RP_BOLD,
    },
    { value: '', style: ST.CELL_TOTAL_LABEL },
  ]);
  cashflowRows.push([
    { value: 'TOTAL PENGELUARAN', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: 'Total Biaya Keluar', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    {
      value: totalExpense,
      formula: `SUMIF(C${cfStartRow}:C${cfEndRow},"Pengeluaran",G${cfStartRow}:G${cfEndRow})`,
      style: ST.CELL_RP_BOLD,
    },
    {
      value: totalIncome - totalExpense,
      formula: `G${cfEndRow + 1}-G${cfEndRow + 2}`,
      style: ST.CELL_RP_BOLD,
    },
  ]);

  // 2. ITINERARY SHEET
  const itineraryHeader: CellSpec[] = [
    { value: 'Hari', style: ST.HDR_AMBER },
    { value: 'Tanggal', style: ST.HDR_AMBER },
    { value: 'Waktu', style: ST.HDR_AMBER },
    { value: 'Destinasi / Aktivitas', style: ST.HDR_AMBER },
    { value: 'Lokasi / Area', style: ST.HDR_AMBER },
    { value: 'Transportasi', style: ST.HDR_AMBER },
    { value: 'Estimasi Biaya (Rp)', style: ST.HDR_AMBER },
    { value: 'Status', style: ST.HDR_AMBER },
    { value: 'Catatan / Tips', style: ST.HDR_AMBER },
  ];

  const itineraryRows: CellSpec[][] = [itineraryHeader];
  wb.itinerary.forEach((item, idx) => {
    const zebraText = idx % 2 === 1 ? ST.CELL_TEXT_ZEBRA : ST.CELL_TEXT;
    const zebraRp = idx % 2 === 1 ? ST.CELL_RP_ZEBRA : ST.CELL_RP;
    const dayStyle =
      item.hari === 'Hari 1'
        ? ST.BADGE_GREEN
        : item.hari === 'Hari 2'
          ? ST.BADGE_AMBER
          : item.hari === 'Hari 3'
            ? ST.BADGE_BLUE
            : ST.BADGE_VIOLET;
    const statusStyle =
      item.status === 'Selesai'
        ? ST.BADGE_GREEN
        : item.status === 'Terjadwal'
          ? ST.BADGE_BLUE
          : item.status === 'Opsional'
            ? ST.BADGE_AMBER
            : ST.BADGE_RED;

    itineraryRows.push([
      { value: item.hari, style: dayStyle },
      { value: item.tanggal, style: ST.CELL_CENTER },
      { value: item.waktu, style: ST.CELL_CENTER },
      { value: item.aktivitas, style: zebraText },
      { value: item.lokasi, style: zebraText },
      { value: item.transportasi, style: zebraText },
      { value: item.estimasiBiaya, style: zebraRp },
      { value: item.status, style: statusStyle },
      { value: item.catatan, style: zebraText },
    ]);
  });

  const totalItinEst = wb.itinerary.reduce((a, b) => a + b.estimasiBiaya, 0);
  itineraryRows.push([
    { value: 'TOTAL ESTIMASI', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: 'Total Estimasi Pengeluaran Aktivitas Itinerary', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    {
      value: totalItinEst,
      formula: `SUM(G${itStartRow}:G${itEndRow})`,
      style: ST.CELL_RP_BOLD,
    },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
  ]);

  // 3. BOOKING SHEET
  const bookingHeader: CellSpec[] = [
    { value: 'Kategori', style: ST.HDR_COBALT },
    { value: 'Nama Hotel / Kendaraan / Layanan', style: ST.HDR_COBALT },
    { value: 'Kode Booking', style: ST.HDR_COBALT },
    { value: 'Kontak Vendor', style: ST.HDR_COBALT },
    { value: 'Check-in / Mulai', style: ST.HDR_COBALT },
    { value: 'Check-out / Selesai', style: ST.HDR_COBALT },
    { value: 'Total Harga (Rp)', style: ST.HDR_COBALT },
    { value: 'Sudah Dibayar (Rp)', style: ST.HDR_COBALT },
    { value: 'Sisa Tagihan (Rp)', style: ST.HDR_COBALT },
    { value: 'Status Bayar', style: ST.HDR_COBALT },
    { value: 'Catatan', style: ST.HDR_COBALT },
  ];

  const bookingRows: CellSpec[][] = [bookingHeader];
  wb.bookings.forEach((b, idx) => {
    const r = idx + 2;
    const zebraText = idx % 2 === 1 ? ST.CELL_TEXT_ZEBRA : ST.CELL_TEXT;
    const zebraRp = idx % 2 === 1 ? ST.CELL_RP_ZEBRA : ST.CELL_RP;
    const statusStyle =
      b.statusBayar === 'Lunas'
        ? ST.BADGE_GREEN
        : b.statusBayar === 'DP'
          ? ST.BADGE_AMBER
          : ST.BADGE_RED;
    const catStyle =
      b.kategori === 'Hotel / Penginapan'
        ? ST.BADGE_BLUE
        : b.kategori === 'Sewa Kendaraan'
          ? ST.BADGE_AMBER
          : b.kategori === 'Tiket Kereta / Pesawat'
            ? ST.BADGE_VIOLET
            : ST.BADGE_GREEN;
    const sisa = Math.max(0, b.totalHarga - b.sudahDibayar);

    bookingRows.push([
      { value: b.kategori, style: catStyle },
      { value: b.namaLayanan, style: zebraText },
      { value: b.kodeBooking, style: ST.CELL_CENTER },
      { value: b.kontakVendor, style: zebraText },
      { value: b.tanggalMulai, style: ST.CELL_CENTER },
      { value: b.tanggalSelesai, style: ST.CELL_CENTER },
      { value: b.totalHarga, style: zebraRp },
      { value: b.sudahDibayar, style: zebraRp },
      { value: sisa, formula: `G${r}-H${r}`, style: zebraRp },
      { value: b.statusBayar, style: statusStyle },
      { value: b.catatan, style: zebraText },
    ]);
  });

  const totBkPrice = wb.bookings.reduce((a, b) => a + b.totalHarga, 0);
  const totBkPaid = wb.bookings.reduce((a, b) => a + b.sudahDibayar, 0);
  bookingRows.push([
    { value: 'TOTAL BOOKING', style: ST.CELL_TOTAL_LABEL },
    { value: 'Rekap Seluruh Pemesanan Hotel, Kendaraan & Tiket', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: totBkPrice, formula: `SUM(G${bkStartRow}:G${bkEndRow})`, style: ST.CELL_RP_BOLD },
    { value: totBkPaid, formula: `SUM(H${bkStartRow}:H${bkEndRow})`, style: ST.CELL_RP_BOLD },
    {
      value: Math.max(0, totBkPrice - totBkPaid),
      formula: `SUM(I${bkStartRow}:I${bkEndRow})`,
      style: ST.CELL_RP_BOLD,
    },
    { value: '', style: ST.CELL_TOTAL_LABEL },
    { value: '', style: ST.CELL_TOTAL_LABEL },
  ]);

  // 4. CHECKLIST SHEET
  const checklistHeader: CellSpec[] = [
    { value: 'Kategori', style: ST.HDR_VIOLET },
    { value: 'Item Perlengkapan / Dokumen', style: ST.HDR_VIOLET },
    { value: 'Jumlah', style: ST.HDR_VIOLET },
    { value: 'PIC', style: ST.HDR_VIOLET },
    { value: 'Prioritas', style: ST.HDR_VIOLET },
    { value: 'Status', style: ST.HDR_VIOLET },
    { value: 'Catatan', style: ST.HDR_VIOLET },
  ];

  const checklistRows: CellSpec[][] = [checklistHeader];
  wb.checklist.forEach((ck, idx) => {
    const zebraText = idx % 2 === 1 ? ST.CELL_TEXT_ZEBRA : ST.CELL_TEXT;
    const prioStyle =
      ck.prioritas === 'Wajib'
        ? ST.BADGE_RED
        : ck.prioritas === 'Penting'
          ? ST.BADGE_AMBER
          : ST.BADGE_BLUE;
    checklistRows.push([
      { value: ck.kategori, style: ST.BADGE_VIOLET },
      { value: ck.item, style: zebraText },
      { value: ck.qty, style: ST.CELL_NUM_CENTER },
      { value: ck.pic, style: ST.CELL_CENTER },
      { value: ck.prioritas, style: prioStyle },
      { value: ck.selesai ? 'Siap' : 'Belum', style: ck.selesai ? ST.BADGE_GREEN : ST.BADGE_AMBER },
      { value: ck.catatan, style: zebraText },
    ]);
  });

  // 5. RINGKASAN SHEET (put first in workbook!)
  const ringkasanRows: CellSpec[][] = [
    [
      { value: `JOGJA TRIP WORKBOOK — ${wb.meta.judul.toUpperCase()}`, style: ST.TITLE_BANNER },
      { value: '', style: ST.TITLE_BANNER },
      { value: '', style: ST.TITLE_BANNER },
      { value: '', style: ST.TITLE_BANNER },
    ],
    [
      {
        value: `Jadwal: ${wb.meta.tanggalMulai} s/d ${wb.meta.tanggalSelesai} · ${wb.meta.jumlahOrang} Orang · Asal: ${wb.meta.kotaAsal}`,
        style: ST.SUBTITLE_BANNER,
      },
      { value: '', style: ST.SUBTITLE_BANNER },
      { value: '', style: ST.SUBTITLE_BANNER },
      { value: '', style: ST.SUBTITLE_BANNER },
    ],
    [
      { value: '', style: ST.DEFAULT },
      { value: '', style: ST.DEFAULT },
      { value: '', style: ST.DEFAULT },
      { value: '', style: ST.DEFAULT },
    ],
    [
      { value: 'Metrik Utama Trip', style: ST.HDR_SLATE },
      { value: 'Nilai (Rp)', style: ST.HDR_SLATE },
      { value: 'Sumber Sheet', style: ST.HDR_SLATE },
      { value: 'Status / Keterangan', style: ST.HDR_SLATE },
    ],
    [
      { value: 'Total Dana Masuk / Budget', style: ST.CELL_TEXT },
      {
        value: totalIncome,
        formula: `Cashflow!G${cfEndRow + 1}`,
        style: ST.CELL_RP,
      },
      { value: 'Cashflow', style: ST.BADGE_GREEN },
      { value: 'Dana terkumpul', style: ST.CELL_TEXT },
    ],
    [
      { value: 'Total Pengeluaran Tercatat', style: ST.CELL_TEXT_ZEBRA },
      {
        value: totalExpense,
        formula: `Cashflow!G${cfEndRow + 2}`,
        style: ST.CELL_RP_ZEBRA,
      },
      { value: 'Cashflow', style: ST.BADGE_RED },
      { value: 'Semua pengeluaran aktual', style: ST.CELL_TEXT_ZEBRA },
    ],
    [
      { value: 'Sisa Saldo Cashflow', style: ST.CELL_TOTAL_LABEL },
      {
        value: totalIncome - totalExpense,
        formula: 'B5-B6',
        style: ST.CELL_RP_BOLD,
      },
      { value: 'Otomatis', style: ST.BADGE_GREEN },
      {
        value: totalIncome - totalExpense >= 0 ? 'Saldo Aman' : 'Overbudget',
        style: totalIncome - totalExpense >= 0 ? ST.BADGE_GREEN : ST.BADGE_RED,
      },
    ],
    [
      { value: 'Sisa Tagihan Booking Belum Lunas', style: ST.CELL_TEXT },
      {
        value: Math.max(0, totBkPrice - totBkPaid),
        formula: `Booking!I${bkEndRow + 1}`,
        style: ST.CELL_RP,
      },
      { value: 'Booking', style: ST.BADGE_BLUE },
      { value: 'Pelunasan hotel / sewa kendaraan', style: ST.CELL_TEXT },
    ],
    [
      { value: '', style: ST.DEFAULT },
      { value: '', style: ST.DEFAULT },
      { value: '', style: ST.DEFAULT },
      { value: '', style: ST.DEFAULT },
    ],
    [
      { value: 'Kategori Budget', style: ST.HDR_EMERALD },
      { value: 'Rencana Budget (Rp)', style: ST.HDR_EMERALD },
      { value: 'Realisasi Cashflow (Rp)', style: ST.HDR_EMERALD },
      { value: 'Sisa Budget Kategori (Rp)', style: ST.HDR_EMERALD },
    ],
  ];

  wb.budgetTargets.forEach((bt, idx) => {
    const r = 11 + idx;
    const actual = wb.cashflow
      .filter((c) => c.tipe === 'Pengeluaran' && c.kategori === bt.kategori)
      .reduce((a, b) => a + b.nominal, 0);
    const zebraText = idx % 2 === 1 ? ST.CELL_TEXT_ZEBRA : ST.CELL_TEXT;
    const zebraRp = idx % 2 === 1 ? ST.CELL_RP_ZEBRA : ST.CELL_RP;

    ringkasanRows.push([
      { value: bt.kategori, style: zebraText },
      { value: bt.rencana, style: zebraRp },
      {
        value: actual,
        formula: `SUMIFS(Cashflow!G${cfStartRow}:G${cfEndRow},Cashflow!D${cfStartRow}:D${cfEndRow},"${bt.kategori}",Cashflow!C${cfStartRow}:C${cfEndRow},"Pengeluaran")`,
        style: zebraRp,
      },
      {
        value: bt.rencana - actual,
        formula: `B${r}-C${r}`,
        style: zebraRp,
      },
    ]);
  });

  const totRencana = wb.budgetTargets.reduce((a, b) => a + b.rencana, 0);
  const lastCatRow = 10 + wb.budgetTargets.length;
  ringkasanRows.push([
    { value: 'TOTAL BUDGET', style: ST.CELL_TOTAL_LABEL },
    { value: totRencana, formula: `SUM(B11:B${lastCatRow})`, style: ST.CELL_RP_BOLD },
    { value: totalExpense, formula: `SUM(C11:C${lastCatRow})`, style: ST.CELL_RP_BOLD },
    { value: totRencana - totalExpense, formula: `SUM(D11:D${lastCatRow})`, style: ST.CELL_RP_BOLD },
  ]);

  return [
    {
      name: 'Ringkasan',
      tabColorRgb: 'FF059669',
      colWidths: [34, 24, 24, 30],
      rows: ringkasanRows,
    },
    {
      name: 'Cashflow',
      tabColorRgb: 'FF10B981',
      colWidths: [14, 12, 16, 18, 42, 16, 18, 20],
      rows: cashflowRows,
      freezeHeaderRow: true,
    },
    {
      name: 'Itinerary',
      tabColorRgb: 'FFD97706',
      colWidths: [11, 14, 16, 40, 26, 22, 18, 14, 38],
      rows: itineraryRows,
      freezeHeaderRow: true,
    },
    {
      name: 'Booking',
      tabColorRgb: 'FF2563EB',
      colWidths: [22, 40, 16, 28, 15, 15, 18, 18, 18, 15, 38],
      rows: bookingRows,
      freezeHeaderRow: true,
    },
    {
      name: 'Checklist',
      tabColorRgb: 'FF7C3AED',
      colWidths: [22, 38, 10, 18, 14, 12, 36],
      rows: checklistRows,
      freezeHeaderRow: true,
    },
  ];
}

export async function exportWorkbookToXlsx(wb: TripWorkbook): Promise<void> {
  const zip = new JSZip();
  const sheets = buildSheets(wb);

  const contentTypesSheets = sheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join('');

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${contentTypesSheets}
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  const workbookSheetsXml = sheets
    .map(
      (s, i) =>
        `<sheet name="${escXml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    )
    .join('');

  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="14000"/></bookViews>
  <sheets>${workbookSheetsXml}</sheets>
  <calcPr calcId="124519" fullCalcOnLoad="1"/>
</workbook>`
  );

  const wbRels = sheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join('');

  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${wbRels}
  <Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
  );

  zip.file('xl/styles.xml', buildStylesXml());

  sheets.forEach((sheet, idx) => {
    zip.file(`xl/worksheets/sheet${idx + 1}.xml`, buildWorksheetXml(sheet));
  });

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const safeSlug = wb.meta.judul
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'jogja-trip-sheet';

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeSlug}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
