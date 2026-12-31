import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kendala tak terduga pada tampilan aplikasi.',
    };
  }

  componentDidCatch(error: Error) {
    // Keep error logged cleanly without crashing the UI tree
    console.error('[DataPath ErrorBoundary]', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-surface text-ink flex items-center justify-center p-5">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-ink">Oops, Terjadi Kesalahan</h1>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Data belajarmu di penyimpanan lokal tetap aman. Tekan tombol di bawah untuk memuat ulang DataPath.
              </p>
            </div>
            {this.state.message && (
              <div className="p-2.5 rounded-xl bg-surface border border-slate-200 font-mono text-[11px] text-slate-500 break-words">
                {this.state.message}
              </div>
            )}
            <button
              onClick={this.handleReload}
              className="w-full h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <RotateCcw className="w-4 h-4" /> Muat Ulang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
