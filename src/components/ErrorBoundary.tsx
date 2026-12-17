import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi gangguan pada aplikasi.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Terjadi kesalahan saat memproses data. Silakan muat ulang atau kembali ke beranda.';
      if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendlyMessage =
          'Akses ditolak oleh aturan keamanan database. Pastikan Anda login menggunakan akun Google admin yang terdaftar.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-6 py-12 text-[#111827]">
          <div className="w-full max-w-lg border border-neutral-200 bg-white p-8">
            <p className="font-mono text-xs font-medium text-red-700">
              Pemulihan Aplikasi
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900">
              Layanan Sedang Mengalami Gangguan
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-700">
              {friendlyMessage}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF]"
              >
                Coba Muat Ulang Tampilan
              </button>
              <a
                href="/"
                className="border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-900 hover:border-neutral-900"
              >
                Kembali ke Beranda
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
