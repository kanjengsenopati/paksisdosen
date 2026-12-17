import { ProjectVisualVariant } from '../data/teachingData';

export type ShowcaseDisplayMode = 'combined' | 'desktop' | 'mobile';

interface ProjectDeviceShowcaseProps {
  variant: ProjectVisualVariant;
  title: string;
  mode?: ShowcaseDisplayMode;
  className?: string;
}

interface DomainMockSpec {
  appDomain: string;
  brandTitle: string;
  accentHex: string;
  navItems: string[];
  desktopKpis: { label: string; value: string; note: string }[];
  desktopRows: { left: string; middle: string; right: string }[];
  chartBars: number[];
  mobileHeader: string;
  mobileSubheader: string;
  mobileMetricLabel: string;
  mobileMetricValue: string;
  mobileRows: { title: string; value: string }[];
  mobileAction: string;
}

const DOMAIN_SPECS: Record<ProjectVisualVariant, DomainMockSpec> = {
  hrm: {
    appDomain: 'hrm.panjiputraperkasa.co.id',
    brandTitle: 'Panji HRIS',
    accentHex: '#1D4ED8',
    navItems: ['Ringkasan', 'Absensi', 'Payroll', 'Cuti & Izin', 'KPI Tim'],
    desktopKpis: [
      { label: 'Hadir Hari Ini', value: '96,4%', note: '248 / 257 staf' },
      { label: 'Payroll Maret', value: 'Siap Cair', note: 'Slip terbit' },
      { label: 'Skor KPI Rata-rata', value: '88,5', note: '+4,2% kuartal' },
    ],
    desktopRows: [
      { left: 'Divisi Operasional', middle: 'Absensi 98%', right: 'KPI 91,2' },
      { left: 'Divisi Keuangan', middle: '2 Pengajuan Cuti', right: 'KPI 89,0' },
      { left: 'Divisi Logistik', middle: 'Payroll Terverifikasi', right: 'KPI 86,4' },
    ],
    chartBars: [64, 72, 68, 84, 88, 92, 96],
    mobileHeader: 'Portal Karyawan',
    mobileSubheader: 'Absensi · Slip Gaji',
    mobileMetricLabel: 'Masuk Kerja',
    mobileMetricValue: '07:54 WIB',
    mobileRows: [
      { title: 'Sisa Cuti Tahunan', value: '9 Hari' },
      { title: 'Slip Gaji Terakhir', value: 'Terbit' },
      { title: 'Indeks KPI Saya', value: '91 / 100' },
    ],
    mobileAction: 'Ajukan Cuti / Izin',
  },
  erp: {
    appDomain: 'erp.cahayatasbih.or.id',
    brandTitle: 'ERP Tasbih',
    accentHex: '#0F766E',
    navItems: ['Dasbor', 'Santri', 'Keuangan', 'Asrama', 'Laporan BI'],
    desktopKpis: [
      { label: 'Santri Aktif', value: '1.240', note: '6 asrama' },
      { label: 'Penerimaan SPP', value: '94,8%', note: 'Periode berjalan' },
      { label: 'Setoran Tahfidz', value: '312', note: 'Selesai pekan ini' },
    ],
    desktopRows: [
      { left: 'Asrama Putra A', middle: 'Hadir 99%', right: 'Rekonsiliasi OK' },
      { left: 'Unit Keuangan SPP', middle: '148 Transaksi', right: 'Kas Seimbang' },
      { left: 'Halaqoh Tahfidz 04', middle: 'Evaluasi Juz 15', right: 'Tercatat' },
    ],
    chartBars: [58, 66, 74, 78, 86, 91, 95],
    mobileHeader: 'Wali Santri',
    mobileSubheader: 'Akademik & SPP',
    mobileMetricLabel: 'Capaian Tahfidz',
    mobileMetricValue: '14 Juz',
    mobileRows: [
      { title: 'Status SPP Bulan Ini', value: 'Lunas' },
      { title: 'Kehadiran Kelas', value: '100%' },
      { title: 'Uang Saku Asrama', value: 'Aktif' },
    ],
    mobileAction: 'Unduh Rekap SPP',
  },
  construction: {
    appDomain: 'proyek.wahanasinergi.co.id',
    brandTitle: 'WSM Site',
    accentHex: '#B45309',
    navItems: ['Kurva-S', 'RAB Biaya', 'Material', 'Termin', 'Laporan'],
    desktopKpis: [
      { label: 'Progres Fisik', value: '74,2%', note: 'Target 72,0%' },
      { label: 'Serapan RAB', value: '69,8%', note: 'Dalam pagu' },
      { label: 'Proyek Aktif', value: '11', note: 'Jawa Tengah' },
    ],
    desktopRows: [
      { left: 'Paket Struktur Beton', middle: 'Bobot 34,5%', right: 'Sesuai Jadwal' },
      { left: 'Pengadaan Besi & Semen', middle: 'PO #8841', right: 'Tiba di Gudang' },
      { left: 'Penagihan Termin III', middle: 'Verifikasi', right: 'Siap Cair' },
    ],
    chartBars: [30, 42, 51, 60, 68, 72, 74],
    mobileHeader: 'Mandor Lapangan',
    mobileSubheader: 'Log Harian Proyek',
    mobileMetricLabel: 'Deviasi Kurva-S',
    mobileMetricValue: '+2,2%',
    mobileRows: [
      { title: 'Tenaga Kerja Hadir', value: '42 Org' },
      { title: 'Stok Semen Gudang', value: '380 Zak' },
      { title: 'Foto Progres', value: 'Terunggah' },
    ],
    mobileAction: 'Kirim Laporan Harian',
  },
  property: {
    appDomain: 'app.mahesakemala.com',
    brandTitle: 'Nawasena',
    accentHex: '#1D4ED8',
    navItems: ['Siteplan', 'Kavling', 'CRM Lead', 'Angsuran', 'Akad KPR'],
    desktopKpis: [
      { label: 'Unit Terjual', value: '142', note: 'Cluster I & II' },
      { label: 'Unit Booking', value: '19', note: 'Proses berkas' },
      { label: 'Akad KPR Bulan Ini', value: '24', note: 'Bank mitra' },
    ],
    desktopRows: [
      { left: 'Blok A-12 (Tipe 45)', middle: 'Terjual · KPR', right: 'Berkas Lengkap' },
      { left: 'Blok B-04 (Tipe 54)', middle: 'Booking Fee', right: 'SLIK OJK Lolos' },
      { left: 'Blok C-09 (Tipe 36)', middle: 'Tersedia', right: 'Siap Huni' },
    ],
    chartBars: [45, 55, 62, 70, 81, 86, 90],
    mobileHeader: 'Sales Properti',
    mobileSubheader: 'Cek Kavling Live',
    mobileMetricLabel: 'Tersedia',
    mobileMetricValue: '28 Unit',
    mobileRows: [
      { title: 'Blok A-12', value: 'Terjual' },
      { title: 'Blok B-04', value: 'Booking' },
      { title: 'Blok C-09', value: 'Tersedia' },
    ],
    mobileAction: 'Kunci Unit Booking',
  },
  hotel: {
    appDomain: 'grandmasterhotel.id',
    brandTitle: 'Grand Master',
    accentHex: '#7C2D12',
    navItems: ['Reservasi', 'Tipe Kamar', 'Ballroom', 'Paket MICE', 'Promo'],
    desktopKpis: [
      { label: 'Okupansi Kamar', value: '84%', note: 'Akhir pekan' },
      { label: 'Booking Langsung', value: '128', note: 'Bulan berjalan' },
      { label: 'Event Ballroom', value: '9', note: 'Jadwal aktif' },
    ],
    desktopRows: [
      { left: 'Executive Suite', middle: 'Check-in 14:00', right: 'Terkonfirmasi' },
      { left: 'Grand Ballroom A', middle: 'Rapat Korporat', right: '180 Tamu' },
      { left: 'Deluxe Twin Room', middle: 'Paket Sarapan', right: 'Tersedia' },
    ],
    chartBars: [60, 64, 72, 79, 82, 88, 84],
    mobileHeader: 'Reservasi Tamu',
    mobileSubheader: 'Purwodadi · Direct',
    mobileMetricLabel: 'Executive Suite',
    mobileMetricValue: 'Tersedia',
    mobileRows: [
      { title: 'Check-In', value: '14:00 WIB' },
      { title: 'Kapasitas Ballroom', value: '400 Pax' },
      { title: 'Paket Menginap', value: 'Sarapan' },
    ],
    mobileAction: 'Pesan Kamar',
  },
  journal: {
    appDomain: 'iamjos.apji.or.id',
    brandTitle: 'IamJOS APJI',
    accentHex: '#4338CA',
    navItems: ['Naskah', 'AI Screen', 'Reviewer', 'Revisi', 'Arsip DOI'],
    desktopKpis: [
      { label: 'Naskah Aktif', value: '318', note: '14 jurnal' },
      { label: 'Lolos Screening', value: '91%', note: 'Format & sitasi' },
      { label: 'Terbit Edisi Ini', value: '64', note: 'Terindeks DOI' },
    ],
    desktopRows: [
      { left: 'MS-2026-412 · AI & Data', middle: 'Peer Review 2/2', right: 'Siap Revisi' },
      { left: 'MS-2026-419 · Sistem Info', middle: 'AI Screening OK', right: 'Assign Editor' },
      { left: 'MS-2026-398 · Maritim', middle: 'Layout Final', right: 'Terbit Vol. 12' },
    ],
    chartBars: [52, 60, 65, 76, 82, 89, 91],
    mobileHeader: 'Author & Editor',
    mobileSubheader: 'Status Naskah',
    mobileMetricLabel: 'MS-2026-412',
    mobileMetricValue: 'Review',
    mobileRows: [
      { title: 'Screening Abstrak', value: 'Lolos' },
      { title: 'Reviewer Sejawat', value: '2 Aktif' },
      { title: 'Target Terbit', value: 'Vol. 12' },
    ],
    mobileAction: 'Lihat Catatan Review',
  },
  pos: {
    appDomain: 'pos.kusumagrosir.id',
    brandTitle: 'Kusuma PoS',
    accentHex: '#047857',
    navItems: ['Kasir PoS', 'Harga Tier', 'Gudang', 'Piutang', 'Analitik BI'],
    desktopKpis: [
      { label: 'Transaksi Hari Ini', value: '642', note: '3 kasir aktif' },
      { label: 'Akurasi Stok', value: '99,4%', note: '2 gudang' },
      { label: 'Margin Grosir', value: '14,8%', note: '+1,4% MoM' },
    ],
    desktopRows: [
      { left: 'Minyak Kemasan 2L (Dus)', middle: 'Tier ≥ 10 Dus', right: 'Stok 420 Dus' },
      { left: 'Gula Pasir 50kg (Karung)', middle: 'Piutang Tempo 14h', right: 'Stok 185 Krg' },
      { left: 'Kopi Sachet (Renteng)', middle: 'Scan Barcode OK', right: 'Stok 960 Rtg' },
    ],
    chartBars: [70, 74, 79, 82, 88, 92, 96],
    mobileHeader: 'Pemilik & Gudang',
    mobileSubheader: 'Pantau Omzet Live',
    mobileMetricLabel: 'Nota Grosir',
    mobileMetricValue: '642 Struk',
    mobileRows: [
      { title: 'Gudang Utama', value: 'Sinkron' },
      { title: 'Peringatan Minimum', value: '4 SKU' },
      { title: 'Margin Harian', value: '14,8%' },
    ],
    mobileAction: 'Buka Laporan BI',
  },
};

function DesktopFrame({
  spec,
  compact,
}: {
  spec: DomainMockSpec;
  compact: boolean;
}) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[8px] border border-white/15 bg-white text-[#111827] shadow-xl">
      {/* Browser Top Chrome */}
      <div className="flex items-center justify-between border-b border-neutral-200 bg-[#F4F5F7] px-2.5 py-1.5">
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
        </div>
        <div className="mx-2 truncate rounded-[3px] border border-neutral-200 bg-white px-2 py-0.5 font-mono text-[8px] text-neutral-500">
          {spec.appDomain}
        </div>
        <div className="font-mono text-[8px] font-medium text-neutral-500">
          WEB
        </div>
      </div>

      {/* App Shell: Sidebar + Main Workspace */}
      <div className="grid flex-1 grid-cols-[68px_1fr] overflow-hidden sm:grid-cols-[84px_1fr]">
        {/* Left Navigation Sidebar */}
        <div className="flex flex-col justify-between border-r border-neutral-200 bg-[#111827] p-2 text-white">
          <div>
            <div className="mb-2.5 truncate border-b border-white/10 pb-1.5 text-[9px] font-semibold tracking-tight text-white">
              {spec.brandTitle}
            </div>
            <div className="space-y-1">
              {spec.navItems.map((nav, idx) => (
                <div
                  key={nav}
                  className={`truncate rounded-[3px] px-1.5 py-1 text-[8px] ${
                    idx === 0
                      ? 'font-semibold text-white'
                      : 'text-neutral-400'
                  }`}
                  style={
                    idx === 0 ? { backgroundColor: spec.accentHex } : undefined
                  }
                >
                  {nav}
                </div>
              ))}
            </div>
          </div>
          <div className="truncate font-mono text-[7px] text-neutral-400">
            v2.4
          </div>
        </div>

        {/* Main Dashboard Body */}
        <div className="flex flex-col justify-between bg-[#FAF9F6] p-2.5 sm:p-3">
          {/* KPI Strip */}
          <div className="grid grid-cols-3 gap-1.5">
            {spec.desktopKpis.map((kpi) => (
              <div
                key={kpi.label}
                className="border border-neutral-200 bg-white p-1.5"
              >
                <div className="truncate text-[7px] font-medium text-neutral-500">
                  {kpi.label}
                </div>
                <div className="mt-0.5 truncate font-mono text-[10px] font-semibold text-neutral-900 tabular-nums sm:text-[11px]">
                  {kpi.value}
                </div>
                {!compact && (
                  <div className="truncate text-[7px] text-neutral-500">
                    {kpi.note}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Mini Bar Analytics + Data List */}
          <div className="mt-2 grid flex-1 grid-cols-12 gap-2">
            {/* Mini Bar Chart */}
            <div className="col-span-5 flex flex-col justify-between border border-neutral-200 bg-white p-2">
              <div className="text-[7px] font-semibold text-neutral-700">
                Tren Periode
              </div>
              <div className="mt-1 flex h-12 items-end gap-1">
                {spec.chartBars.map((val, idx) => (
                  <div
                    key={idx}
                    className="flex-1 rounded-t-[1px]"
                    style={{
                      height: `${val}%`,
                      backgroundColor:
                        idx === spec.chartBars.length - 1
                          ? spec.accentHex
                          : '#CBD5E1',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Structured Rows */}
            <div className="col-span-7 flex flex-col justify-between border border-neutral-200 bg-white p-2">
              <div className="text-[7px] font-semibold text-neutral-700">
                Aktivitas Modul
              </div>
              <div className="mt-1 divide-y divide-neutral-100">
                {spec.desktopRows.map((row) => (
                  <div
                    key={row.left}
                    className="flex items-center justify-between gap-1 py-1 text-[7.5px]"
                  >
                    <span className="truncate font-medium text-neutral-900">
                      {row.left}
                    </span>
                    <span
                      className="shrink-0 font-mono text-[7px] font-medium"
                      style={{ color: spec.accentHex }}
                    >
                      {row.right}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileFrame({ spec }: { spec: DomainMockSpec }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[14px] border-[2.5px] border-[#2C3444] bg-white text-[#111827] shadow-2xl">
      {/* Phone Top Notch */}
      <div className="flex items-center justify-center bg-[#111827] py-1">
        <span className="h-1 w-7 rounded-full bg-neutral-600" />
      </div>

      {/* App Header */}
      <div
        className="px-2.5 py-2 text-white"
        style={{ backgroundColor: spec.accentHex }}
      >
        <div className="truncate text-[8.5px] font-semibold leading-tight">
          {spec.mobileHeader}
        </div>
        <div className="truncate text-[7px] text-white/80">
          {spec.mobileSubheader}
        </div>
      </div>

      {/* Mobile Body */}
      <div className="flex flex-1 flex-col justify-between bg-[#FAF9F6] p-2">
        <div className="border border-neutral-200 bg-white p-1.5">
          <div className="truncate text-[6.5px] text-neutral-500">
            {spec.mobileMetricLabel}
          </div>
          <div className="mt-0.5 truncate font-mono text-[10px] font-semibold text-neutral-900 tabular-nums">
            {spec.mobileMetricValue}
          </div>
        </div>

        <div className="my-1.5 divide-y divide-neutral-200 border border-neutral-200 bg-white px-1.5">
          {spec.mobileRows.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between gap-1 py-1 text-[7px]"
            >
              <span className="truncate text-neutral-600">{item.title}</span>
              <span className="shrink-0 font-mono font-semibold text-neutral-900 tabular-nums">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div
          className="truncate rounded-[3px] py-1 text-center text-[7px] font-semibold text-white"
          style={{ backgroundColor: '#111827' }}
        >
          {spec.mobileAction}
        </div>
      </div>
    </div>
  );
}

export function ProjectDeviceShowcase({
  variant,
  title,
  mode = 'combined',
  className = '',
}: ProjectDeviceShowcaseProps) {
  const spec = DOMAIN_SPECS[variant];

  return (
    <div
      className={`group relative overflow-hidden bg-gradient-to-br from-[#141820] via-[#1B2230] to-[#111827] p-4 sm:p-5 ${className}`}
      role="img"
      aria-label={`Mockup dashboard desktop dan mobile untuk ${title}`}
    >
      {/* Subtle Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {mode === 'combined' && (
        <div className="relative mx-auto h-full w-full max-w-[520px]">
          {/* Desktop Dashboard Window */}
          <div className="h-[88%] w-[86%]">
            <DesktopFrame spec={spec} compact />
          </div>

          {/* Overlapping Mobile Companion Frame */}
          <div className="absolute right-0 bottom-0 h-[78%] w-[30%] min-w-[96px] max-w-[134px] transition-transform duration-200 ease-out group-hover:-translate-y-1">
            <MobileFrame spec={spec} />
          </div>
        </div>
      )}

      {mode === 'desktop' && (
        <div className="relative mx-auto h-full w-full max-w-[560px]">
          <DesktopFrame spec={spec} compact={false} />
        </div>
      )}

      {mode === 'mobile' && (
        <div className="relative mx-auto flex h-full items-center justify-center">
          <div className="h-full max-h-[280px] w-[156px]">
            <MobileFrame spec={spec} />
          </div>
        </div>
      )}
    </div>
  );
}
