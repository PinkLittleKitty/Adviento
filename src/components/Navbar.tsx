import React from 'react';
import { Settings, ArrowLeft, Bug } from 'lucide-react';
import { CountdownTimer } from './CountdownTimer';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.endsWith('.local'));

interface NavbarProps {
  roomName: string;
  isAdmin?: boolean;
  testMode?: boolean;
  onToggleTestMode?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  roomName,
  isAdmin = false,
  testMode = false,
  onToggleTestMode,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full h-14 bg-canvas/75 backdrop-blur-md border-b border-white/10 px-4 sm:px-6">
      <div className="max-w-5xl h-full mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#/"
            className="flex items-center gap-2 group text-primary hover:text-[#eed08f] transition-colors focus-ring rounded-subtle p-0.5"
            aria-label="Ir al inicio"
          >
            <span className="font-serif text-2xl tracking-tight font-medium">Adviento</span>
          </a>

          {roomName && (
            <>
              <span className="text-white/20 select-none">/</span>
              <span className="text-xs text-muted truncate max-w-[130px] sm:max-w-xs font-medium">
                {roomName}
              </span>
            </>
          )}
        </div>

        <div className="hidden md:flex items-center">
          <CountdownTimer />
        </div>

        <div className="flex items-center gap-2">
          {isLocalhost && onToggleTestMode && (
            <button
              type="button"
              onClick={onToggleTestMode}
              className={`h-8 px-3 rounded-pill border text-xs flex items-center gap-1.5 transition-colors cursor-pointer focus-ring ${testMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-medium'
                : 'bg-surface/80 hover:bg-surfaceRaised border-white/10 text-muted hover:text-primary backdrop-blur-sm'
                }`}
              title="Modo de prueba local (desbloquea todas las puertas para testing)"
            >
              <Bug className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">Test</span>
              {testMode && <span className="text-[10px] uppercase font-mono px-1 rounded bg-amber-500/30">ON</span>}
            </button>
          )}

          {!isAdmin ? (
            <a
              href="#/admin"
              className="h-8 px-3 rounded-pill bg-surface/80 hover:bg-surfaceRaised border border-white/10 text-xs text-muted hover:text-primary flex items-center gap-1.5 transition-colors focus-ring backdrop-blur-sm shadow-sm"
              title="Panel de administración"
            >
              <Settings className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">Admin</span>
            </a>
          ) : (
            <a
              href="#/"
              className="h-8 px-3.5 rounded-pill bg-surface/80 hover:bg-surfaceRaised border border-white/15 text-xs text-primary flex items-center gap-1.5 transition-colors focus-ring backdrop-blur-sm shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Ver calendario</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
};
