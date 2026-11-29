import React, { useState, useEffect } from 'react';
import { X, Heart, Ticket, Music, HelpCircle, Check, Copy } from 'lucide-react';
import { DayContent } from '../types';

interface DayModalProps {
  dayNumber: number;
  content: DayContent;
  recipientName: string;
  onClose: () => void;
}

export const DayModal: React.FC<DayModalProps> = ({
  dayNumber,
  content,
  recipientName,
  onClose,
}) => {
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const copyCoupon = () => {
    if (content.couponText) {
      navigator.clipboard.writeText(`Vale del día ${dayNumber}: ${content.couponText}`);
      setCopiedCoupon(true);
      setTimeout(() => setCopiedCoupon(false), 2000);
    }
  };

  const getYouTubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : null;
  };

  const embedUrl = getYouTubeEmbedUrl(content.youtubeUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-day-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-canvas/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-lg bg-surface border border-borderMedium rounded-panel shadow-modal overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-borderSubtle flex items-center justify-between bg-surfaceRaised/50">
          <div className="flex items-center gap-3">
            <span className="font-serif text-3xl font-medium text-crimson leading-none tnum">
              {dayNumber}
            </span>
            <div className="h-5 w-[1px] bg-borderSubtle" />
            <div>
              <p className="text-[11px] font-mono text-muted uppercase tracking-wider">
                {dayNumber === 24 ? 'Nochebuena' : `${dayNumber} de diciembre`}
              </p>
              <h2 id="modal-day-title" className="text-sm font-semibold text-primary">
                {content.title || `Día ${dayNumber}`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="w-8 h-8 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-muted hover:text-primary flex items-center justify-center transition-colors focus-ring cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-6 max-h-[72vh] overflow-y-auto">
          <div className="space-y-2">
            <p className="text-[11px] font-mono text-muted uppercase tracking-wider">
              Para {recipientName}
            </p>
            <p className="font-serif text-xl sm:text-2xl text-primary leading-relaxed whitespace-pre-line font-normal">
              {content.message}
            </p>
          </div>

          {content.imageUrl && (
            <div className="rounded-card overflow-hidden border border-borderSubtle bg-canvas">
              <img
                src={content.imageUrl}
                alt={`Recuerdo visual para el día ${dayNumber}`}
                className="w-full max-h-72 object-cover object-center"
                loading="lazy"
              />
            </div>
          )}

          {embedUrl && (
            <div className="rounded-card overflow-hidden border border-borderSubtle bg-canvas">
              <div className="flex items-center gap-2 px-3.5 py-2 border-b border-borderSubtle text-[12px] text-secondary">
                <Music className="w-3.5 h-3.5 stroke-[1.5] text-crimson" />
                <span>Música para este día</span>
              </div>
              <div className="aspect-video w-full">
                <iframe
                  src={embedUrl}
                  title={`Canción día ${dayNumber}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {content.couponText && (
            <div className="border border-dashed border-gold/40 bg-surfaceRaised/60 rounded-card p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span className="flex items-center gap-1.5 text-gold">
                  <Ticket className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span className="font-medium">Vale personal canjeable</span>
                </span>
                <span className="font-mono tnum">N.° {dayNumber}</span>
              </div>

              <p className="font-serif text-lg text-primary italic">
                "{content.couponText}"
              </p>

              <button
                type="button"
                onClick={copyCoupon}
                className="flex items-center gap-1.5 text-xs text-secondary hover:text-primary transition-colors focus-ring cursor-pointer"
              >
                {copiedCoupon ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[1.5]" />
                    <span className="text-emerald-400 font-medium">Copiado al portapapeles</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>Copiar texto del vale</span>
                  </>
                )}
              </button>
            </div>
          )}

          {content.riddleQuestion && (
            <div className="border border-borderSubtle bg-canvas/70 rounded-card p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] text-muted">
                <HelpCircle className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Adivinanza del día</span>
              </div>

              <p className="text-sm text-primary leading-relaxed">
                {content.riddleQuestion}
              </p>

              {showRiddleAnswer ? (
                <div className="pt-2 border-t border-borderSubtle animate-in fade-in duration-150">
                  <p className="text-xs font-serif text-gold text-base">
                    {content.riddleAnswer || 'Respuesta correcta'}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowRiddleAnswer(true)}
                  className="text-xs text-secondary hover:text-primary underline underline-offset-4 transition-colors focus-ring cursor-pointer"
                >
                  Ver respuesta
                </button>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-borderSubtle bg-surfaceRaised/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-4 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-primary font-medium transition-colors focus-ring cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
