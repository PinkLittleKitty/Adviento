import React from 'react';
import { Settings, ArrowLeft, Bug, Share2, Check, Gift, RotateCcw } from 'lucide-react';
import { CountdownTimer } from './CountdownTimer';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.endsWith('.local'));

interface NavbarProps {
  roomName?: string;
  recipientName?: string;
  totalOpened?: number;
  copiedLink?: boolean;
  onCopyLink?: () => void;
  isAdmin?: boolean;
  showAdminButton?: boolean;
  testMode?: boolean;
  onToggleTestMode?: () => void;
  roomId?: string;
  onResetProgress?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  roomName,
  recipientName,
  totalOpened,
  copiedLink = false,
  onCopyLink,
  isAdmin = false,
  showAdminButton = false,
  testMode = false,
  onToggleTestMode,
  roomId,
  onResetProgress,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-gradient-to-b from-[#1b0308]/95 via-[#1b0308]/85 to-transparent backdrop-blur-md border-b border-[#e8bc66]/20 px-3 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <a
            href="#/"
            className="flex items-center gap-2 group text-[#fff6eb] hover:text-[#eed08f] transition-colors focus-ring rounded-subtle p-0.5 flex-shrink-0"
            aria-label="Ir al inicio"
          >
            <span className="font-serif text-lg sm:text-2xl tracking-tight font-bold">Adviento</span>
          </a>

          {roomName && (
            <>
              <div className="h-4 w-[1px] bg-white/20 hidden sm:block flex-shrink-0" />
              <div className="hidden sm:flex flex-col md:flex-row md:items-center md:gap-2 leading-tight min-w-0">
                <span className="font-serif text-xs sm:text-sm text-[#eed08f] font-medium truncate max-w-[130px] md:max-w-[200px]">
                  {roomName}
                </span>
                {recipientName && (
                  <span className="text-[10px] sm:text-xs text-white/50 truncate hidden md:inline">
                    para <strong className="text-white/80 font-medium">{recipientName}</strong>
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center flex-shrink-0">
          {totalOpened !== undefined ? (
            <div className="h-8 px-2.5 sm:px-3.5 rounded-full bg-[#2a060e]/80 border border-[#e8bc66]/30 shadow-gift flex items-center gap-2 sm:gap-2.5 backdrop-blur-sm whitespace-nowrap">
              <div className="flex items-center gap-1.5 text-xs text-[#eed08f]">
                <Gift className="w-3.5 h-3.5 text-[#eed08f] flex-shrink-0" />
                <span className="font-mono text-[11px] sm:text-xs font-bold">{totalOpened}/24</span>
                <span className="text-[10px] text-white/50 uppercase tracking-wider hidden lg:inline">abiertos</span>
              </div>
              <div className="h-3 w-[1px] bg-white/20 hidden md:block" />
              <div className="hidden md:flex items-center">
                <CountdownTimer bare />
              </div>
            </div>
          ) : (
            <div className="hidden md:flex items-center">
              <CountdownTimer />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {onCopyLink && (
            <button
              type="button"
              onClick={onCopyLink}
              aria-label="Copiar enlace del calendario"
              className="h-8 px-2.5 sm:px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-[#e8bc66]/30 text-xs text-[#eed08f] flex items-center gap-1.5 transition-all shadow-sm cursor-pointer focus-ring"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
                  <span className="text-emerald-400 font-medium text-[11px] sm:text-xs">¡Copiado!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 stroke-[1.8]" />
                  <span className="hidden sm:inline text-[11px] sm:text-xs font-medium">Compartir</span>
                </>
              )}
            </button>
          )}

          {onResetProgress && (
            <button
              type="button"
              onClick={onResetProgress}
              className="h-8 px-2 sm:px-2.5 rounded-full border border-white/10 bg-white/[0.04] hover:bg-rose-950/40 hover:border-rose-800/40 text-white/50 hover:text-rose-200 text-xs flex items-center gap-1.5 transition-colors cursor-pointer focus-ring"
              title="Reiniciar regalos abiertos"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden lg:inline text-[11px]">Reiniciar</span>
            </button>
          )}

          {isLocalhost && onToggleTestMode && (
            <button
              type="button"
              onClick={onToggleTestMode}
              className={`h-8 px-2.5 rounded-full border text-xs flex items-center gap-1.5 transition-colors cursor-pointer focus-ring ${testMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-medium font-mono text-[11px]'
                : 'bg-white/[0.04] hover:bg-white/[0.1] border-white/10 text-white/40 hover:text-white/80 text-[11px]'
                }`}
              title="Modo de prueba local (desbloquea todas las puertas para testing)"
            >
              <Bug className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden md:inline">Test</span>
              {testMode && <span className="text-[9px] uppercase font-mono px-1 rounded bg-amber-500/30">ON</span>}
            </button>
          )}

          {!isAdmin ? (
            showAdminButton && (
              <a
                href={roomId ? `#/admin?room=${roomId}` : '#/admin'}
                className="h-8 w-8 sm:w-auto sm:px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs text-white/70 hover:text-white flex items-center justify-center gap-1.5 transition-colors focus-ring backdrop-blur-sm shadow-sm"
                title="Panel de administración"
              >
                <Settings className="w-3.5 h-3.5 stroke-[1.5]" />
                <span className="hidden sm:inline text-[11px]">Admin</span>
              </a>
            )
          ) : (
            <a
              href="#/"
              className="h-8 px-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs text-primary flex items-center gap-1.5 transition-colors focus-ring backdrop-blur-sm shadow-sm"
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
