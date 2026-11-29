import React, { useState, useEffect } from 'react';
import { X, Heart, Ticket, Music, HelpCircle, Check, Download, Star, ChevronRight, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DayContent } from '../types';
import { downloadCouponImage } from '../utils/couponCanvas';
import { CouponTicket } from './CouponTicket';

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
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [isDownloaded, setIsDownloaded] = useState<boolean>(false);
  const [isUnboxing, setIsUnboxing] = useState<boolean>(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    try {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#e0ae53', '#cf2438', '#ffffff', '#f4ccd3'],
      });
    } catch { }

    const timer = setTimeout(() => setIsUnboxing(false), 350);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
    };
  }, [onClose]);

  const handleDownloadCoupon = () => {
    if (!content.couponText) return;
    downloadCouponImage(
      content.couponText,
      recipientName,
      dayNumber,
      content.couponCount || '1+'
    );
    setIsDownloaded(true);
    try {
      confetti({
        particleCount: 30,
        spread: 40,
        origin: { y: 0.7 },
        colors: ['#e0ae53', '#fbe29b', '#ffffff'],
      });
    } catch { }
    setTimeout(() => setIsDownloaded(false), 3000);
  };

  const getYouTubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : null;
  };

  const embedUrl = getYouTubeEmbedUrl(content.youtubeUrl);
  const isDay24 = dayNumber === 24;

  const triviaOptions = content.riddleOptions && content.riddleOptions.length > 0
    ? content.riddleOptions
    : null;

  const handleSelectQuizOption = (index: number) => {
    if (quizSubmitted) return;
    setSelectedOption(index);
    setQuizSubmitted(true);

    const chosenText = triviaOptions ? triviaOptions[index] : '';
    const isCorrect = content.riddleAnswer
      ? chosenText.trim().toLowerCase() === content.riddleAnswer.trim().toLowerCase()
      : true;

    if (isCorrect) {
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.5 },
          colors: ['#e0ae53', '#34d399', '#ffffff'],
        });
      } catch { }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-day-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <div
        className={`relative w-full max-w-lg bg-gradient-to-b from-[#2a060e] via-[#1f040a] to-[#140206] border border-[#e8bc66]/40 rounded-panel shadow-modal overflow-hidden my-auto transition-transform duration-300 ${isUnboxing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}
      >
        <div className="h-2.5 w-full bg-gradient-to-r from-[#c78f30] via-[#fae3a0] via-50% to-[#c78f30] shadow-sm" />

        <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span
              className={`font-serif text-3xl sm:text-4xl leading-none font-bold italic ${isDay24 ? 'text-gold' : 'text-crimson'
                }`}
            >
              {dayNumber}
            </span>
            <div className="h-6 w-[1px] bg-white/15" />
            <div>
              <p className="text-[10px] font-sans text-gold/90 uppercase tracking-widest font-semibold">
                {isDay24 ? 'Nochebuena • El gran día' : `${dayNumber} de diciembre`}
              </p>
              <h2 id="modal-day-title" className="text-sm sm:text-base font-serif font-medium text-primary">
                {content.title || `Día ${dayNumber}`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-secondary hover:text-white flex items-center justify-center transition-colors focus-ring cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-5 max-h-[75vh] overflow-y-auto">
          {content.message && (
            <div className="p-5 sm:p-6 rounded-card bg-[#fcf8f0] text-[#2c1710] shadow-gift border border-[#e5d4be] space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#e5d4be]/80 pb-2">
                <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-widest font-semibold text-[#8a5d3b]">
                  Para {recipientName}
                </span>
                <span className="text-[11px] font-serif italic text-[#8a5d3b]">
                  {dayNumber} de diciembre
                </span>
              </div>

              <p className="font-serif text-lg sm:text-xl text-[#2c1710] leading-relaxed whitespace-pre-line font-normal">
                {content.message}
              </p>
            </div>
          )}

          {content.imageUrl && (
            <div className="rounded-card overflow-hidden border border-[#eed08f]/30 bg-black/40 shadow-gift">
              <img
                src={content.imageUrl}
                alt={`Recuerdo para el día ${dayNumber}`}
                className="w-full max-h-72 object-cover object-center"
                loading="lazy"
              />
            </div>
          )}

          {content.couponText && (
            <div className="relative p-5 sm:p-6 rounded-card bg-[#f8f2e4] text-[#1c1714] border-2 border-[#d9c4a3] shadow-gift space-y-4 overflow-hidden">
              <div
                className="absolute inset-0 pointer-events-none opacity-30"
                style={{
                  background:
                    'repeating-conic-gradient(from 0deg at 50% 45%, #f8f2e4 0deg 7.5deg, #eee3ce 7.5deg 15deg)',
                }}
              />

              <div className="relative z-10 flex items-center justify-between border-b border-[#dfcca9] pb-2">
                <span
                  className="font-black text-xl sm:text-2xl text-[#1c1714] tracking-tight uppercase"
                  style={{ fontFamily: '"Impact", "Arial Black", sans-serif' }}
                >
                  ¡Conseguiste un...
                </span>
                <span className="text-[11px] font-sans font-bold text-[#8a6845] bg-[#ebd8ba] px-2.5 py-0.5 rounded-pill uppercase tracking-wider">
                  Día {dayNumber}
                </span>
              </div>

              <div className="relative z-10 flex justify-center py-1">
                <CouponTicket
                  couponCount={content.couponCount || '1+'}
                  className="w-full max-w-[310px] sm:max-w-[330px]"
                />
              </div>

              <div className="relative z-10 text-center pt-1">
                <p
                  className="font-black text-2xl sm:text-3xl text-[#1c1714] leading-tight tracking-tight uppercase"
                  style={{ fontFamily: '"Impact", "Arial Black", sans-serif' }}
                >
                  {content.couponText}
                </p>
                <p className="text-xs text-[#7a5a3a] font-serif italic mt-1 font-medium">
                  Válido para {recipientName} • Día {dayNumber} de diciembre
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-center pt-1">
                <button
                  type="button"
                  onClick={handleDownloadCoupon}
                  aria-label="Descargar imagen del cupón"
                  className="h-10 px-5 rounded-subtle bg-[#1c1714] hover:bg-[#332a24] text-[#fffaf5] text-xs font-bold tracking-wide uppercase flex items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer transform active:scale-95"
                >
                  {isDownloaded ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
                      <span>¡Tarjeta guardada!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 text-[#eed08f] stroke-[2]" />
                      <span>Descargar imagen del cupón</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {content.riddleQuestion && (
            <div className="p-5 rounded-card bg-[#28070e] border border-white/15 shadow-gift space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-gold font-medium">
                  <HelpCircle className="w-4 h-4 stroke-[1.5]" />
                  <span className="uppercase tracking-wider text-[11px] font-semibold">Trivia del día</span>
                </div>
                <span className="text-[10px] text-muted font-sans">
                  {triviaOptions ? 'Elige la opción correcta' : 'Adivinanza'}
                </span>
              </div>

              <p className="font-serif text-base sm:text-lg text-primary leading-snug">
                "{content.riddleQuestion}"
              </p>

              {triviaOptions ? (
                <div className="space-y-2 pt-1">
                  {triviaOptions.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = content.riddleAnswer
                      ? option.trim().toLowerCase() === content.riddleAnswer.trim().toLowerCase()
                      : false;

                    let btnClass = 'bg-white/[0.05] border-white/10 hover:bg-white/10 text-secondary';
                    if (quizSubmitted) {
                      if (isCorrect) {
                        btnClass = 'bg-emerald-900/60 border-emerald-500 text-emerald-100 font-medium shadow-sm';
                      } else if (isSelected && !isCorrect) {
                        btnClass = 'bg-rose-950/60 border-rose-500/80 text-rose-200';
                      } else {
                        btnClass = 'opacity-40 border-white/5 text-muted';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectQuizOption(idx)}
                        disabled={quizSubmitted}
                        className={`w-full p-3 rounded-subtle border text-xs sm:text-sm text-left flex items-center justify-between gap-3 transition-all cursor-pointer focus-ring ${btnClass}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 h-5 rounded-full border border-current/30 flex items-center justify-center text-[10px] font-mono flex-shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{option}</span>
                        </div>
                        {quizSubmitted && isCorrect && (
                          <Check className="w-4 h-4 text-emerald-400 stroke-[2.5] flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}

                  {quizSubmitted && (
                    <div className="p-3 rounded-subtle bg-black/40 border border-white/10 text-xs text-secondary mt-2 animate-in fade-in flex items-center gap-2">
                      <Star className="w-3.5 h-3.5 text-gold flex-shrink-0 fill-gold" />
                      <span>
                        Respuesta correcta: <strong className="text-white">{content.riddleAnswer || '¡Bien jugado!'}</strong>
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                content.riddleAnswer && (
                  <div className="pt-1">
                    {!quizSubmitted ? (
                      <button
                        type="button"
                        onClick={() => setQuizSubmitted(true)}
                        className="text-xs text-gold hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
                      >
                        Revelar respuesta
                      </button>
                    ) : (
                      <div className="p-3 rounded-subtle bg-black/40 border border-white/10 animate-in fade-in">
                        <p className="text-xs text-secondary font-medium">
                          Respuesta: <span className="text-primary font-bold">{content.riddleAnswer}</span>
                        </p>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          )}

          {embedUrl && (
            <div className="space-y-2">
              <span className="text-xs text-gold/90 flex items-center gap-1.5 font-medium">
                <Music className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Canción de hoy:</span>
              </span>
              <div className="aspect-video w-full rounded-card overflow-hidden border border-white/15 bg-black shadow-gift">
                <iframe
                  src={embedUrl}
                  title="Canción del día"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          )}
        </div>

        <div className="px-5 sm:px-6 py-3.5 bg-white/[0.02] border-t border-white/10 flex items-center justify-between">
          <span className="text-[11px] text-muted italic">
            Guardado en tu calendario
          </span>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 rounded-pill bg-gradient-to-r from-[#cf2438] to-[#9e1626] hover:brightness-110 text-white text-xs font-semibold shadow-gift transition-all cursor-pointer focus-ring"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
