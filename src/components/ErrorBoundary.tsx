import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Ocorreu um erro inesperado.' };
  }

  override render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMessage =
          'Sua sessão não possui permissão para esta operação no banco de dados. Conecte uma conta autorizada no painel administrativo.';
      }
      return (
        <div className="min-h-screen bg-[#F7F6F3] text-[#14171C] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-black/10 rounded-3xl p-8 space-y-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D46] font-medium">
              Aviso do Sistema
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#14171C]">
              Não foi possível concluir a solicitação
            </h1>
            <p className="text-sm text-[#4B5563] leading-relaxed">{friendlyMessage}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-[#14171C] text-white px-6 py-2.5 text-sm font-medium hover:bg-[#232832] transition-colors"
              >
                Recarregar Página
              </button>
              <a
                href="/"
                className="rounded-full border border-black/15 px-6 py-2.5 text-sm font-medium text-[#14171C] hover:bg-black/5 transition-colors"
              >
                Voltar ao Início
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
