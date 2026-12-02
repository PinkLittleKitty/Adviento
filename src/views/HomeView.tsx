import React, { useState, useEffect } from 'react';
import { Lock, ArrowRight, Gift, KeyRound } from 'lucide-react';
import { SnowEffect } from '../components/SnowEffect';
import { CountdownTimer } from '../components/CountdownTimer';
import { subscribeToAuthState } from '../services/authService';

export const HomeView: React.FC = () => {
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    return subscribeToAuthState((user) => setIsSignedIn(Boolean(user)));
  }, []);

  const handleGoToRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = roomCodeInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (clean) {
      window.location.hash = `#/room/${clean}`;
    }
  };

  return (
    <div className="min-h-screen text-primary relative flex flex-col justify-between selection:bg-crimson selection:text-white">
      <SnowEffect />

      <header className="w-full h-14 border-b border-[#e8bc66]/20 px-4 sm:px-6 flex items-center justify-between relative z-10 bg-[#1f040a]/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="font-serif text-2xl tracking-tight font-medium text-[#fffaf5]">Adviento</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex">
            <CountdownTimer />
          </div>
          {isSignedIn && (
            <a
              href="#/admin"
              className="h-8 px-3.5 rounded-pill bg-[#3a0912]/90 hover:bg-[#4d0c18] border border-[#e8bc66]/30 text-xs text-[#eed08f] hover:text-white flex items-center gap-1.5 transition-colors focus-ring shadow-sm"
            >
              <Lock className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Admin</span>
            </a>
          )}
        </div>
      </header>

      <main className="max-w-xl w-full mx-auto px-4 py-12 sm:py-16 text-center relative z-10 flex-1 flex flex-col justify-center">
        <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-gradient-to-br from-[#cf2438] to-[#6b1422] border border-[#e8bc66]/40 flex items-center justify-center shadow-gift">
          <Gift className="w-6 h-6 text-[#eed08f] stroke-[1.5]" />
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal text-primary tracking-tight mb-3">
          Calendario de Adviento
        </h1>

        <p className="text-sm sm:text-base text-secondary/80 max-w-md mx-auto leading-relaxed mb-8">
          Para abrir tu calendario, ingresa con tu enlace o escribe tu código.
        </p>

        <div className="sm:hidden flex justify-center mb-6">
          <CountdownTimer />
        </div>

        <div className="max-w-sm w-full mx-auto p-5 sm:p-6 rounded-card bg-[#28060d]/90 border border-[#e8bc66]/30 shadow-gift text-left space-y-4">
          <form onSubmit={handleGoToRoom} className="space-y-3">
            <label htmlFor="room-code-input" className="block text-xs text-[#eed08f] font-medium flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 stroke-[1.5] text-[#eed08f]" />
              <span>¿Tenés un código de sala?</span>
            </label>

            <div className="flex items-center gap-2">
              <input
                id="room-code-input"
                type="text"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value)}
                placeholder="Ej. 1234..."
                className="w-full h-10 bg-[#160206] text-[#fffaf5] border border-[#e8bc66]/30 rounded-subtle px-3 text-xs font-mono focus-ring placeholder:text-muted/60"
              />

              <button
                type="submit"
                disabled={!roomCodeInput.trim()}
                className="h-10 px-4 rounded-subtle bg-gradient-to-r from-[#cf2438] to-[#9e1626] hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shadow-gift focus-ring flex-shrink-0"
              >
                <span>Entrar</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
              </button>
            </div>
          </form>

          <p className="text-[11px] text-muted leading-relaxed border-t border-white/10 pt-3">
            O hacé clic directamente en el link que te enviaron.
          </p>
        </div>
      </main>
    </div>
  );
};
