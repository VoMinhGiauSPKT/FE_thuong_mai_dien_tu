import type { Fill, Font, Worksheet } from 'exceljs';
import { formatChartBucketLabel } from '@/lib/dashboard-date';
import type {
  AdminDashboardOverview,
  OrganizerDashboardOverview,
  TrafficSource,
} from '@/types/dashboard';

const VND_NUM_FMT = '#,##0" ₫"';
const INT_NUM_FMT = '#,##0';
const PCT_NUM_FMT = '0.0"%"';

const TITLE_FONT: Partial<Font> = {
  name: 'Arial',
  size: 14,
  bold: true,
  color: { argb: 'FF0B2447' },
};

const SUBTITLE_FONT: Partial<Font> = {
  name: 'Arial',
  size: 10,
  italic: true,
  color: { argb: 'FF475569' },
};

const SECTION_FONT: Partial<Font> = {
  name: 'Arial',
  size: 11,
  bold: true,
  color: { argb: 'FF0B4A99' },
};

const HEADER_FONT: Partial<Font> = {
  name: 'Arial',
  size: 10,
  bold: true,
  color: { argb: 'FFFFFFFF' },
};

const HEADER_FILL: Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF0B4A99' },
};

const TOTAL_FILL: Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFEFF6FF' },
};

const ZEBRA_FILL: Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF8FAFC' },
};

const THIN_BORDER = {
  top: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
  left: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
  bottom: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
  right: { style: 'thin' as const, color: { argb: 'FFE2E8F0' } },
};

const TRAFFIC_SOURCE_LABELS: Record<TrafficSource, string> = {
  FACEBOOK: 'Facebook',
  TIKTOK: 'TikTok',
  ZALO: 'Zalo',
  INSTAGRAM: 'Instagram',
  YOUTUBE: 'YouTube',
  GOOGLE: 'Google',
  DIRECT: 'Trực tiếp',
  OTHER: 'Nguồn khác',
};

const EVENT_STATUS_LABELS: Record<string, string> = {
  PENDING_APPROVAL: 'Chờ duyệt',
  PUBLISHED: 'Đang mở bán',
  REJECTED: 'Từ chối',
  CANCELLED: 'Đã hủy',
  COMPLETED: 'Đã kết thúc',
};

type ColumnFormat = 'text' | 'vnd' | 'int' | 'pct';

interface TableColumnSpec {
  header: string;
  format?: ColumnFormat;
  minWidth?: number;
}

function formatExportTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

function formatChangeText(value: number | null): string {
  if (value === null) return 'Kỳ trước = 0';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

function addReportBanner(
  sheet: Worksheet,
  title: string,
  metaLines: string[],
  colSpan: number,
): number {
  const safeSpan = Math.max(2, colSpan);

  const titleRow = sheet.addRow([title]);
  titleRow.font = TITLE_FONT;
  titleRow.height = 24;
  sheet.mergeCells(titleRow.number, 1, titleRow.number, safeSpan);

  for (const line of metaLines) {
    const metaRow = sheet.addRow([line]);
    metaRow.font = SUBTITLE_FONT;
    metaRow.height = 18;
    sheet.mergeCells(metaRow.number, 1, metaRow.number, safeSpan);
  }

  sheet.addRow([]);
  return sheet.rowCount;
}

function addStyledTable(
  sheet: Worksheet,
  columns: TableColumnSpec[],
  rows: Array<Array<string | number>>,
  options?: {
    sectionTitle?: string;
    totalRow?: Array<string | number>;
    freezeHeader?: boolean;
  },
): { headerRowNumber: number; firstDataRowNumber: number } {
  if (options?.sectionTitle) {
    const sectionRow = sheet.addRow([options.sectionTitle]);
    sectionRow.font = SECTION_FONT;
    sectionRow.height = 22;
    sheet.mergeCells(sectionRow.number, 1, sectionRow.number, columns.length);
  }

  const headerRow = sheet.addRow(columns.map((c) => c.header));
  headerRow.height = 24;
  headerRow.eachCell((cell, colNumber) => {
    const col = columns[colNumber - 1];
    cell.font = HEADER_FONT;
    cell.fill = HEADER_FILL;
    cell.border = THIN_BORDER;
    cell.alignment = {
      vertical: 'middle',
      horizontal: col?.format && col.format !== 'text' ? 'right' : 'left',
      wrapText: true,
    };
  });

  if (options?.freezeHeader) {
    sheet.views = [{ state: 'frozen', ySplit: headerRow.number }];
  }

  const firstDataRowNumber = headerRow.number + 1;

  rows.forEach((values, rowIdx) => {
    const dataRow = sheet.addRow(values);
    dataRow.height = 20;
    dataRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const col = columns[colNumber - 1];
      cell.font = { name: 'Arial', size: 10, color: { argb: 'FF0F172A' } };
      cell.border = THIN_BORDER;
      if (rowIdx % 2 === 1) {
        cell.fill = ZEBRA_FILL;
      }
      applyCellFormat(cell, col?.format);
    });
  });

  if (options?.totalRow) {
    const totalRow = sheet.addRow(options.totalRow);
    totalRow.height = 22;
    totalRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const col = columns[colNumber - 1];
      cell.font = {
        name: 'Arial',
        size: 10,
        bold: true,
        color: { argb: 'FF0B2447' },
      };
      cell.fill = TOTAL_FILL;
      cell.border = THIN_BORDER;
      applyCellFormat(cell, col?.format);
    });
  }

  return { headerRowNumber: headerRow.number, firstDataRowNumber };
}

function applyCellFormat(
  cell: Worksheet['getCell'] extends (...args: never[]) => infer C ? C : never,
  format?: ColumnFormat,
) {
  if (format === 'vnd') {
    cell.numFmt = VND_NUM_FMT;
    cell.alignment = { vertical: 'middle', horizontal: 'right' };
  } else if (format === 'int') {
    cell.numFmt = INT_NUM_FMT;
    cell.alignment = { vertical: 'middle', horizontal: 'right' };
  } else if (format === 'pct') {
    cell.numFmt = PCT_NUM_FMT;
    cell.alignment = { vertical: 'middle', horizontal: 'right' };
  } else {
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  }
}

function autoFitColumns(sheet: Worksheet, columns: TableColumnSpec[]): void {
  columns.forEach((col, index) => {
    const colNumber = index + 1;
    const sheetCol = sheet.getColumn(colNumber);
    let maxLen = Math.max(col.header.length, col.minWidth ?? 14);

    sheetCol.eachCell({ includeEmpty: false }, (cell) => {
      // Skip merged title/section rows when estimating column width
      if (cell.isMerged && cell.master !== cell) return;
      if (cell.isMerged && Number(cell.row) <= 4) return;
      const raw = cell.value;
      const text =
        typeof raw === 'number'
          ? raw.toLocaleString('vi-VN') + (col.format === 'vnd' ? ' ₫' : '')
          : String(raw ?? '');
      if (text.length > maxLen) {
        maxLen = text.length;
      }
    });

    sheetCol.width = Math.min(Math.max(maxLen + 4, col.minWidth ?? 14), 48);
  });
}

function triggerBrowserDownload(buffer: ArrayBuffer, fileName: string): void {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function createWorkbook() {
  const excelModule = await import('exceljs');
  const WorkbookCtor = excelModule.Workbook ?? excelModule.default?.Workbook;
  const workbook = new WorkbookCtor();
  workbook.creator = 'DGT Events';
  workbook.created = new Date();
  return workbook;
}

export async function exportAdminDashboardExcel(
  overview: AdminDashboardOverview,
  meta: {
    categoryLabel: string;
    cityLabel: string | null;
  },
): Promise<string> {
  const workbook = await createWorkbook();

  const rangeLabel = `${overview.dateRange.from} đến ${overview.dateRange.to}`;
  const exportedAt = formatExportTimestamp(new Date());
  const filterSummary = [
    `Kỳ báo cáo: ${rangeLabel} (so sánh kỳ trước: ${overview.dateRange.prevFrom} đến ${overview.dateRange.prevTo})`,
    `Bộ lọc: Danh mục = ${meta.categoryLabel} | Thành phố = ${meta.cityLabel ?? 'Tất cả'} | Xuất lúc: ${exportedAt}`,
  ];

  // 1. Sheet TongQuan
  const overviewSheet = workbook.addWorksheet('TongQuan');
  const overviewCols: TableColumnSpec[] = [
    { header: 'Chỉ số', format: 'text', minWidth: 34 },
    { header: 'Giá trị kỳ này', format: 'text', minWidth: 22 },
    { header: 'Ghi chú / So sánh kỳ trước', format: 'text', minWidth: 32 },
  ];
  addReportBanner(
    overviewSheet,
    'BÁO CÁO TỔNG QUAN ADMIN BI - DGT EVENTS',
    filterSummary,
    overviewCols.length,
  );
  const { firstDataRowNumber: adminKpiStart } = addStyledTable(
    overviewSheet,
    overviewCols,
    [
      [
        'Tổng doanh thu gộp (GMV)',
        overview.kpis.grossRevenue,
        'Tổng giá trị đơn hàng tạo ra trong kỳ',
      ],
      [
        'Doanh thu thuần (đã thanh toán)',
        overview.kpis.netRevenue,
        `Kỳ trước: ${overview.comparison.prevNetRevenue.toLocaleString('vi-VN')} ₫ (${formatChangeText(overview.comparison.netRevenueChangePercent)})`,
      ],
      [
        'Lợi nhuận sàn (Phí sàn 5%)',
        overview.kpis.platformFee,
        `Kỳ trước: ${overview.comparison.prevPlatformFee.toLocaleString('vi-VN')} ₫ (${formatChangeText(overview.comparison.platformFeeChangePercent)})`,
      ],
      [
        'Thực nhận Nhà tổ chức',
        overview.kpis.organizerNetTotal,
        'Tổng doanh thu sau phí sàn phân bổ cho BTC',
      ],
      [
        'Giá trị đơn trung bình (AOV)',
        overview.kpis.aov,
        'Trung bình mỗi đơn thanh toán thành công',
      ],
      [
        'Tổng số vé đã bán',
        overview.kpis.totalTicketsSold,
        'Vé hợp lệ & đã sử dụng trong kỳ',
      ],
      [
        'Tổng lượt check-in',
        overview.kpis.totalCheckedIn,
        overview.kpis.totalTicketsSold > 0
          ? `Tỷ lệ check-in: ${((overview.kpis.totalCheckedIn / overview.kpis.totalTicketsSold) * 100).toFixed(1)}%`
          : 'Chưa có vé bán',
      ],
      [
        'Sự kiện chờ phê duyệt',
        overview.kpis.pendingEventsCount,
        'Trạng thái hiện tại trên hệ thống',
      ],
    ],
    { sectionTitle: '1. Chỉ số tài chính & vận hành (KPIs)' },
  );

  for (let i = 0; i < 5; i++) {
    applyCellFormat(overviewSheet.getRow(adminKpiStart + i).getCell(2), 'vnd');
  }
  for (let i = 5; i < 8; i++) {
    applyCellFormat(overviewSheet.getRow(adminKpiStart + i).getCell(2), 'int');
  }

  overviewSheet.addRow([]);

  const funnelCols: TableColumnSpec[] = [
    { header: 'Bước trong phễu', format: 'text', minWidth: 34 },
    { header: 'Số lượng / Tỷ lệ', format: 'text', minWidth: 22 },
    { header: 'Diễn giải', format: 'text', minWidth: 32 },
  ];
  const { firstDataRowNumber: adminFunnelStart } = addStyledTable(
    overviewSheet,
    funnelCols,
    [
      ['Tổng lượt xem sự kiện', overview.funnel.totalViews, 'Tổng lượt xem tích lũy'],
      ['Đơn hàng được tạo', overview.funnel.totalOrdersCreated, 'Tất cả đơn tạo trong kỳ'],
      ['Đơn thanh toán thành công', overview.funnel.paidOrdersCount, `Tỷ lệ thành công: ${overview.funnel.paymentSuccessRate.toFixed(1)}%`],
      ['Tỷ lệ chuyển đổi (Xem → Mua)', `${overview.funnel.conversionRate.toFixed(2)}%`, 'Đơn thành công / Tổng lượt xem'],
      ['Tỷ lệ hủy / bỏ đơn', `${overview.funnel.abandonmentRate.toFixed(2)}%`, 'Đơn không hoàn tất thanh toán'],
      ['Tỷ lệ khách mua lại', `${overview.funnel.repeatPurchaseRate.toFixed(2)}%`, 'Khách có từ 2 đơn thành công trở lên'],
      ['Thời gian thanh toán trung bình', `${overview.funnel.avgOrderCycleSeconds} giây`, 'Từ lúc tạo đơn đến lúc PAID'],
    ],
    { sectionTitle: '2. Phễu chuyển đổi & Hiệu suất thanh toán' },
  );
  for (let i = 0; i < 3; i++) {
    applyCellFormat(overviewSheet.getRow(adminFunnelStart + i).getCell(2), 'int');
  }
  autoFitColumns(overviewSheet, overviewCols);

  // 2. Sheet DoanhThuTheoKy
  const revenueSheet = workbook.addWorksheet('DoanhThuTheoKy');
  const revenueCols: TableColumnSpec[] = [
    {
      header: overview.dateRange.bucketUnit === 'month' ? 'Tháng' : 'Ngày',
      format: 'text',
      minWidth: 16,
    },
    { header: 'Doanh thu gộp', format: 'vnd', minWidth: 18 },
    { header: 'Doanh thu thuần', format: 'vnd', minWidth: 18 },
    { header: 'Phí sàn (5%)', format: 'vnd', minWidth: 18 },
    { header: 'Số đơn hàng', format: 'int', minWidth: 14 },
  ];
  addReportBanner(
    revenueSheet,
    'DOANH THU & ĐƠN HÀNG THEO KỲ',
    filterSummary,
    revenueCols.length,
  );
  const revTotals = overview.revenueChart.reduce(
    (acc, row) => ({
      gross: acc.gross + row.grossRevenue,
      net: acc.net + row.netRevenue,
      fee: acc.fee + row.platformFee,
      orders: acc.orders + row.ordersCount,
    }),
    { gross: 0, net: 0, fee: 0, orders: 0 },
  );
  addStyledTable(
    revenueSheet,
    revenueCols,
    overview.revenueChart.map((row) => [
      formatChartBucketLabel(row.date, overview.dateRange.bucketUnit),
      row.grossRevenue,
      row.netRevenue,
      row.platformFee,
      row.ordersCount,
    ]),
    {
      freezeHeader: true,
      totalRow: [
        'Tổng cộng',
        revTotals.gross,
        revTotals.net,
        revTotals.fee,
        revTotals.orders,
      ],
    },
  );
  autoFitColumns(revenueSheet, revenueCols);

  // 3. Sheet TheoDanhMuc
  const categorySheet = workbook.addWorksheet('TheoDanhMuc');
  const categoryCols: TableColumnSpec[] = [
    { header: 'Danh mục', format: 'text', minWidth: 26 },
    { header: 'Doanh thu thuần', format: 'vnd', minWidth: 18 },
    { header: 'Số vé đã bán', format: 'int', minWidth: 16 },
    { header: 'Tỷ trọng doanh thu', format: 'pct', minWidth: 18 },
  ];
  addReportBanner(
    categorySheet,
    'CƠ CẤU DOANH THU THEO DANH MỤC',
    filterSummary,
    categoryCols.length,
  );
  const totalCatRev = overview.categoryBreakdown.reduce(
    (sum, item) => sum + item.revenue,
    0,
  );
  const totalCatTickets = overview.categoryBreakdown.reduce(
    (sum, item) => sum + item.ticketsSold,
    0,
  );
  addStyledTable(
    categorySheet,
    categoryCols,
    overview.categoryBreakdown.map((item) => [
      item.categoryName,
      item.revenue,
      item.ticketsSold,
      totalCatRev > 0 ? Number(((item.revenue / totalCatRev) * 100).toFixed(1)) : 0,
    ]),
    {
      freezeHeader: true,
      totalRow: ['Tổng cộng', totalCatRev, totalCatTickets, totalCatRev > 0 ? 100 : 0],
    },
  );
  autoFitColumns(categorySheet, categoryCols);

  // 4. Sheet NguonTruyCapUTM
  const utmSheet = workbook.addWorksheet('NguonTruyCapUTM');
  const utmCols: TableColumnSpec[] = [
    { header: 'Kênh / Mạng xã hội', format: 'text', minWidth: 24 },
    { header: 'Lượt truy cập', format: 'int', minWidth: 16 },
    { header: 'Tỷ trọng (%)', format: 'pct', minWidth: 16 },
  ];
  addReportBanner(
    utmSheet,
    'NGUỒN TRUY CẬP TỪ MẠNG XÃ HỘI & UTM',
    filterSummary,
    utmCols.length,
  );
  const totalVisits = (overview.trafficSources ?? []).reduce(
    (sum, item) => sum + item.visits,
    0,
  );
  addStyledTable(
    utmSheet,
    utmCols,
    (overview.trafficSources ?? []).map((item) => [
      TRAFFIC_SOURCE_LABELS[item.source] ?? item.source,
      item.visits,
      Number(item.sharePercent.toFixed(1)),
    ]),
    {
      freezeHeader: true,
      totalRow: ['Tổng cộng', totalVisits, totalVisits > 0 ? 100 : 0],
    },
  );
  autoFitColumns(utmSheet, utmCols);

  // 5. Sheet DiaLyDonHang
  const geoSheet = workbook.addWorksheet('DiaLyDonHang');
  const geoCols: TableColumnSpec[] = [
    { header: 'Tỉnh / Thành phố', format: 'text', minWidth: 24 },
    { header: 'Tổng đơn tạo', format: 'int', minWidth: 14 },
    { header: 'Đơn thành công', format: 'int', minWidth: 16 },
    { header: 'Đơn hủy', format: 'int', minWidth: 12 },
    { header: 'Số vé bán', format: 'int', minWidth: 14 },
    { header: 'Doanh thu', format: 'vnd', minWidth: 18 },
  ];
  addReportBanner(
    geoSheet,
    'PHÂN BỔ ĐƠN HÀNG THEO ĐỊA LÝ',
    filterSummary,
    geoCols.length,
  );
  const geoTotals = overview.geoBreakdown.reduce(
    (acc, row) => ({
      orders: acc.orders + row.ordersCount,
      paid: acc.paid + row.paidOrdersCount,
      cancelled: acc.cancelled + row.cancelledOrdersCount,
      tickets: acc.tickets + row.ticketsSold,
      revenue: acc.revenue + row.revenue,
    }),
    { orders: 0, paid: 0, cancelled: 0, tickets: 0, revenue: 0 },
  );
  addStyledTable(
    geoSheet,
    geoCols,
    overview.geoBreakdown.map((row) => [
      row.city,
      row.ordersCount,
      row.paidOrdersCount,
      row.cancelledOrdersCount,
      row.ticketsSold,
      row.revenue,
    ]),
    {
      freezeHeader: true,
      totalRow: [
        'Tổng cộng',
        geoTotals.orders,
        geoTotals.paid,
        geoTotals.cancelled,
        geoTotals.tickets,
        geoTotals.revenue,
      ],
    },
  );
  autoFitColumns(geoSheet, geoCols);

  // 6. Sheet TopSuKien_DoiSoat
  const settlementSheet = workbook.addWorksheet('TopSuKien_DoiSoat');
  const topEventCols: TableColumnSpec[] = [
    { header: 'ID', format: 'int', minWidth: 8 },
    { header: 'Tên sự kiện', format: 'text', minWidth: 32 },
    { header: 'Danh mục', format: 'text', minWidth: 18 },
    { header: 'Thành phố', format: 'text', minWidth: 16 },
    { header: 'Số vé bán', format: 'int', minWidth: 14 },
    { header: 'Doanh thu', format: 'vnd', minWidth: 18 },
  ];
  addReportBanner(
    settlementSheet,
    'TOP SỰ KIỆN & ĐỐI SOÁT NHÀ TỔ CHỨC',
    filterSummary,
    topEventCols.length,
  );
  addStyledTable(
    settlementSheet,
    topEventCols,
    overview.topEvents.map((ev) => [
      ev.id,
      ev.title,
      ev.categoryName,
      ev.city,
      ev.ticketsSold,
      ev.revenue,
    ]),
    { sectionTitle: '1. Top sự kiện doanh thu cao' },
  );

  settlementSheet.addRow([]);

  const settlementCols: TableColumnSpec[] = [
    { header: 'ID BTC', format: 'int', minWidth: 10 },
    { header: 'Nhà tổ chức', format: 'text', minWidth: 30 },
    { header: 'Số sự kiện', format: 'int', minWidth: 14 },
    { header: 'Tổng doanh số', format: 'vnd', minWidth: 18 },
    { header: 'Phí sàn (5%)', format: 'vnd', minWidth: 18 },
    { header: 'Thực nhận BTC', format: 'vnd', minWidth: 18 },
  ];
  const settleTotals = overview.organizerSettlements.reduce(
    (acc, row) => ({
      events: acc.events + row.eventsCount,
      gross: acc.gross + row.grossSales,
      fee: acc.fee + row.platformFee,
      net: acc.net + row.netPayout,
    }),
    { events: 0, gross: 0, fee: 0, net: 0 },
  );
  addStyledTable(
    settlementSheet,
    settlementCols,
    overview.organizerSettlements.map((row) => [
      row.organizerId,
      row.organizerName,
      row.eventsCount,
      row.grossSales,
      row.platformFee,
      row.netPayout,
    ]),
    {
      sectionTitle: '2. Bảng đối soát Nhà tổ chức',
      totalRow: [
        '',
        'Tổng cộng',
        settleTotals.events,
        settleTotals.gross,
        settleTotals.fee,
        settleTotals.net,
      ],
    },
  );
  autoFitColumns(settlementSheet, topEventCols);

  const fileName = `BaoCao_Admin_BI_${overview.dateRange.from}_${overview.dateRange.to}.xlsx`;
  const buffer = await workbook.xlsx.writeBuffer();
  triggerBrowserDownload(buffer as ArrayBuffer, fileName);
  return fileName;
}

export async function exportOrganizerDashboardExcel(
  overview: OrganizerDashboardOverview,
  meta: {
    selectedEventLabel: string;
  },
): Promise<string> {
  const workbook = await createWorkbook();

  const rangeLabel = `${overview.dateRange.from} đến ${overview.dateRange.to}`;
  const exportedAt = formatExportTimestamp(new Date());
  const filterSummary = [
    `Kỳ báo cáo: ${rangeLabel} (so sánh kỳ trước: ${overview.dateRange.prevFrom} đến ${overview.dateRange.prevTo})`,
    `Phạm vi sự kiện: ${meta.selectedEventLabel} | Xuất lúc: ${exportedAt}`,
  ];

  // 1. Sheet TongQuan
  const overviewSheet = workbook.addWorksheet('TongQuan');
  const overviewCols: TableColumnSpec[] = [
    { header: 'Chỉ số', format: 'text', minWidth: 34 },
    { header: 'Giá trị kỳ này', format: 'text', minWidth: 22 },
    { header: 'Ghi chú / So sánh kỳ trước', format: 'text', minWidth: 32 },
  ];
  addReportBanner(
    overviewSheet,
    'BÁO CÁO DOANH THU NHÀ TỔ CHỨC - DGT EVENTS',
    filterSummary,
    overviewCols.length,
  );
  const { firstDataRowNumber: orgKpiStart } = addStyledTable(
    overviewSheet,
    overviewCols,
    [
      [
        'Doanh thu bán vé',
        overview.kpis.netRevenue,
        `Kỳ trước: ${overview.comparison.prevNetRevenue.toLocaleString('vi-VN')} ₫ (${formatChangeText(overview.comparison.netRevenueChangePercent)})`,
      ],
      [
        'Phí nền tảng (5%)',
        overview.kpis.platformFee,
        'Khấu trừ tự động trên đơn thanh toán thành công',
      ],
      [
        'Doanh thu thực nhận',
        overview.kpis.netPayout,
        `Kỳ trước: ${overview.comparison.prevNetPayout.toLocaleString('vi-VN')} ₫ (${formatChangeText(overview.comparison.netPayoutChangePercent)})`,
      ],
      [
        'Giá trị đơn trung bình (AOV)',
        overview.kpis.aov,
        'Trung bình mỗi đơn thanh toán thành công',
      ],
      ['Tổng số vé đã bán', overview.kpis.totalTicketsSold, 'Vé hợp lệ & đã check-in'],
      [
        'Tổng lượt check-in',
        overview.kpis.totalCheckedIn,
        `Tỷ lệ check-in: ${overview.kpis.checkInRate.toFixed(1)}%`,
      ],
    ],
    { sectionTitle: '1. Tổng quan doanh thu & vận hành' },
  );

  for (let i = 0; i < 4; i++) {
    applyCellFormat(overviewSheet.getRow(orgKpiStart + i).getCell(2), 'vnd');
  }
  for (let i = 4; i < 6; i++) {
    applyCellFormat(overviewSheet.getRow(orgKpiStart + i).getCell(2), 'int');
  }

  overviewSheet.addRow([]);

  const { firstDataRowNumber: orgFunnelStart } = addStyledTable(
    overviewSheet,
    overviewCols,
    [
      ['Tổng lượt xem sự kiện', overview.funnel.totalViews, 'Tổng lượt xem trang sự kiện'],
      ['Đơn hàng được tạo', overview.funnel.totalOrdersCreated, 'Tổng đơn đặt vé trong kỳ'],
      ['Đơn thanh toán thành công', overview.funnel.paidOrdersCount, 'Đơn đã hoàn tất VietQR'],
      ['Tỷ lệ chuyển đổi (Xem → Mua)', `${overview.funnel.conversionRate.toFixed(2)}%`, 'Đơn thành công / Lượt xem'],
      ['Tỷ lệ bỏ đơn', `${overview.funnel.abandonmentRate.toFixed(2)}%`, 'Đơn hết hạn hoặc hủy'],
    ],
    { sectionTitle: '2. Phễu chuyển đổi' },
  );
  for (let i = 0; i < 3; i++) {
    applyCellFormat(overviewSheet.getRow(orgFunnelStart + i).getCell(2), 'int');
  }
  autoFitColumns(overviewSheet, overviewCols);

  // 2. Sheet DoanhThuTheoKy
  const revenueSheet = workbook.addWorksheet('DoanhThuTheoKy');
  const revenueCols: TableColumnSpec[] = [
    {
      header: overview.dateRange.bucketUnit === 'month' ? 'Tháng' : 'Ngày',
      format: 'text',
      minWidth: 16,
    },
    { header: 'Doanh thu bán vé', format: 'vnd', minWidth: 18 },
    { header: 'Số vé đã bán', format: 'int', minWidth: 16 },
  ];
  addReportBanner(
    revenueSheet,
    'DOANH THU & SỐ VÉ BÁN THEO KỲ',
    filterSummary,
    revenueCols.length,
  );
  const revTotals = overview.revenueChart.reduce(
    (acc, row) => ({
      revenue: acc.revenue + row.revenue,
      tickets: acc.tickets + row.ticketsSold,
    }),
    { revenue: 0, tickets: 0 },
  );
  addStyledTable(
    revenueSheet,
    revenueCols,
    overview.revenueChart.map((row) => [
      formatChartBucketLabel(row.date, overview.dateRange.bucketUnit),
      row.revenue,
      row.ticketsSold,
    ]),
    {
      freezeHeader: true,
      totalRow: ['Tổng cộng', revTotals.revenue, revTotals.tickets],
    },
  );
  autoFitColumns(revenueSheet, revenueCols);

  // 3. Sheet TheoHangVe
  const tierSheet = workbook.addWorksheet('TheoHangVe');
  const tierCols: TableColumnSpec[] = [
    { header: 'Hạng vé / Vùng vé', format: 'text', minWidth: 26 },
    { header: 'Đã bán', format: 'int', minWidth: 14 },
    { header: 'Tổng chỗ', format: 'int', minWidth: 14 },
    { header: 'Tỷ lệ lấp đầy', format: 'pct', minWidth: 16 },
    { header: 'Doanh thu', format: 'vnd', minWidth: 18 },
  ];
  addReportBanner(
    tierSheet,
    'HIỆU SUẤT BÁN VÉ THEO HẠNG VÉ',
    filterSummary,
    tierCols.length,
  );
  const tierTotals = overview.tierBreakdown.reduce(
    (acc, row) => ({
      sold: acc.sold + row.soldQuantity,
      total: acc.total + row.totalQuantity,
      revenue: acc.revenue + row.revenue,
    }),
    { sold: 0, total: 0, revenue: 0 },
  );
  addStyledTable(
    tierSheet,
    tierCols,
    overview.tierBreakdown.map((row) => [
      row.tierName,
      row.soldQuantity,
      row.totalQuantity,
      Number(row.occupancyRate.toFixed(1)),
      row.revenue,
    ]),
    {
      freezeHeader: true,
      totalRow: [
        'Tổng cộng',
        tierTotals.sold,
        tierTotals.total,
        tierTotals.total > 0
          ? Number(((tierTotals.sold / tierTotals.total) * 100).toFixed(1))
          : 0,
        tierTotals.revenue,
      ],
    },
  );
  autoFitColumns(tierSheet, tierCols);

  // 4. Sheet NguonTruyCapUTM
  const utmSheet = workbook.addWorksheet('NguonTruyCapUTM');
  const utmCols: TableColumnSpec[] = [
    { header: 'Kênh / Mạng xã hội', format: 'text', minWidth: 24 },
    { header: 'Lượt truy cập', format: 'int', minWidth: 16 },
    { header: 'Tỷ trọng (%)', format: 'pct', minWidth: 16 },
  ];
  addReportBanner(
    utmSheet,
    'NGUỒN TRUY CẬP SỰ KIỆN TỪ MẠNG XÃ HỘI & UTM',
    filterSummary,
    utmCols.length,
  );
  const totalVisits = (overview.trafficSources ?? []).reduce(
    (sum, item) => sum + item.visits,
    0,
  );
  addStyledTable(
    utmSheet,
    utmCols,
    (overview.trafficSources ?? []).map((item) => [
      TRAFFIC_SOURCE_LABELS[item.source] ?? item.source,
      item.visits,
      Number(item.sharePercent.toFixed(1)),
    ]),
    {
      freezeHeader: true,
      totalRow: ['Tổng cộng', totalVisits, totalVisits > 0 ? 100 : 0],
    },
  );
  autoFitColumns(utmSheet, utmCols);

  // 5. Sheet HieuSuatSuKien
  const eventsSheet = workbook.addWorksheet('HieuSuatSuKien');
  const eventsCols: TableColumnSpec[] = [
    { header: 'ID', format: 'int', minWidth: 8 },
    { header: 'Tên sự kiện', format: 'text', minWidth: 32 },
    { header: 'Trạng thái', format: 'text', minWidth: 16 },
    { header: 'Vé đã bán', format: 'int', minWidth: 12 },
    { header: 'Tổng chỗ', format: 'int', minWidth: 12 },
    { header: 'Đã check-in', format: 'int', minWidth: 14 },
    { header: 'Doanh thu', format: 'vnd', minWidth: 18 },
    { header: 'Thực nhận', format: 'vnd', minWidth: 18 },
  ];
  addReportBanner(
    eventsSheet,
    'HIỆU SUẤT CHI TIẾT TỪNG SỰ KIỆN',
    filterSummary,
    eventsCols.length,
  );
  const evTotals = overview.eventsTable.reduce(
    (acc, row) => ({
      sold: acc.sold + row.soldQuantity,
      total: acc.total + row.totalQuantity,
      checkedIn: acc.checkedIn + row.checkedInCount,
      revenue: acc.revenue + row.revenue,
      payout: acc.payout + row.netPayout,
    }),
    { sold: 0, total: 0, checkedIn: 0, revenue: 0, payout: 0 },
  );
  addStyledTable(
    eventsSheet,
    eventsCols,
    overview.eventsTable.map((row) => [
      row.id,
      row.title,
      EVENT_STATUS_LABELS[row.status] ?? row.status,
      row.soldQuantity,
      row.totalQuantity,
      row.checkedInCount,
      row.revenue,
      row.netPayout,
    ]),
    {
      freezeHeader: true,
      totalRow: [
        '',
        'Tổng cộng',
        '',
        evTotals.sold,
        evTotals.total,
        evTotals.checkedIn,
        evTotals.revenue,
        evTotals.payout,
      ],
    },
  );
  autoFitColumns(eventsSheet, eventsCols);

  const fileName = `BaoCao_NhaToChuc_${overview.dateRange.from}_${overview.dateRange.to}.xlsx`;
  const buffer = await workbook.xlsx.writeBuffer();
  triggerBrowserDownload(buffer as ArrayBuffer, fileName);
  return fileName;
}
