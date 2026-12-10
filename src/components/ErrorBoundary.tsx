import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocurrió un error inesperado.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-gutter-lg">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl max-w-md w-full shadow-sm flex flex-col gap-gutter-md text-center">
            <span className="material-symbols-outlined text-headline-lg text-light-error mx-auto" aria-hidden="true">
              error_outline
            </span>
            <h1 className="font-headline text-headline-md text-light-primary">
              No se pudo completar la operación
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90"
            >
              Recargar portal
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
