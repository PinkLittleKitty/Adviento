import React from 'react';
import { Settings, ArrowLeft } from 'lucide-react';
import { CountdownTimer } from './CountdownTimer';

interface NavbarProps {
  roomName: string;
  isAdmin?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  roomName,
  isAdmin = false,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full h-14 bg-canvas/90 backdrop-blur-md border-b border-borderSubtle px-4 sm:px-6">
      <div className="max-w-5xl h-full mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#/"
            className="flex items-center gap-2 group text-primary hover:text-white transition-colors focus-ring rounded-subtle p-0.5"
            aria-label="Ir al inicio"
          >
            <span className="font-serif text-2xl tracking-tight font-medium">Adviento</span>
          </a>

          {roomName && (
            <>
              <span className="text-borderSubtle select-none">/</span>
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
          {!isAdmin ? (
            <a
              href="#/admin"
              className="min-h-[34px] px-2.5 rounded-subtle bg-surface hover:bg-surfaceRaised border border-borderSubtle text-xs text-muted hover:text-primary flex items-center gap-1.5 transition-colors focus-ring"
              title="Panel de administración"
            >
              <Settings className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">Admin</span>
            </a>
          ) : (
            <a
              href="#/"
              className="min-h-[34px] px-3 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-primary flex items-center gap-1.5 transition-colors focus-ring"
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
