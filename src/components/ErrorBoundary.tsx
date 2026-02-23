import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-gray-900 border border-brand-orange/30 p-8 rounded-sm text-center shadow-2xl">
                        <div className="mb-6 flex justify-center">
                            <div className="p-4 bg-brand-orange/10 rounded-full">
                                <AlertTriangle className="w-12 h-12 text-brand-orange" />
                            </div>
                        </div>
                        <h1 className="text-3xl font-black mb-4 font-heading tracking-tight">STABILITY ALERT</h1>
                        <p className="text-gray-400 mb-8 leading-relaxed font-medium">
                            We encountered a technical issue while rendering the application. This is typically caused by a connection glitch or a temporary state error.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full bg-brand-orange text-white font-black px-8 py-4 text-lg hover:bg-white hover:text-black transition-all duration-300 flex items-center justify-center gap-3 diagonal-cut tracking-widest"
                        >
                            <RefreshCw className="w-5 h-5" />
                            REFRESH SYSTEM
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
