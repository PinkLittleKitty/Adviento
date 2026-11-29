import React, { useState, useEffect } from 'react';
import {
  Plus, Trash2, Copy, Check, Save, Settings,
  Lock, KeyRound, Image, Music, Ticket, HelpCircle,
  FileText, Database, Download, Upload, ChevronLeft, ChevronRight, Eye, ExternalLink, Globe
} from 'lucide-react';
import { RoomConfig, DayContent, ContentType } from '../types';
import {
  getLocalRooms, saveRoomData, deleteRoomData, getAdminPin, setAdminPin,
  getSavedFirebaseConfig, saveFirebaseConfig, exportRoomsJson, importRoomsJson,
  subscribeToAllRooms
} from '../services/storageService';
import { createBlankRoom } from '../services/defaultData';
import { Navbar } from '../components/Navbar';
import { SnowEffect } from '../components/SnowEffect';
import { getTimezone, setTimezone, COMMON_TIMEZONES } from '../services/timeService';

export const AdminView: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('adviento_admin_auth') === 'true';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [rooms, setRooms] = useState<Record<string, RoomConfig>>({});
  const [activeRoomId, setActiveRoomId] = useState<string>('mama');
  const [activeDayNum, setActiveDayNum] = useState<number>(1);

  const [editTitle, setEditTitle] = useState('');
  const [editMessage, setEditMessage] = useState('');
  const [editSurpriseType, setEditSurpriseType] = useState<ContentType>('letter');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editYoutubeUrl, setEditYoutubeUrl] = useState('');
  const [editCouponText, setEditCouponText] = useState('');
  const [editCouponCount, setEditCouponCount] = useState('1+');
  const [editRiddleQuestion, setEditRiddleQuestion] = useState('');
  const [editRiddleOptions, setEditRiddleOptions] = useState<string>('');
  const [editRiddleAnswer, setEditRiddleAnswer] = useState('');

  const [saveToast, setSaveToast] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showNewRoomModal, setShowNewRoomModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const [newRoomId, setNewRoomId] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomRecipient, setNewRoomRecipient] = useState('');
  const [cloneFromRoom, setCloneFromRoom] = useState<string>('');

  const [newPin, setNewPin] = useState('');
  const [selectedTz, setSelectedTz] = useState(getTimezone());
  const [tzSavedNotice, setTzSavedNotice] = useState(false);
  const [firebaseConfigText, setFirebaseConfigText] = useState('');
  const [firebaseStatus, setFirebaseStatus] = useState<string>('');

  useEffect(() => {
    if (showSettingsModal) {
      const active = getSavedFirebaseConfig();
      if (active) {
        setFirebaseConfigText(JSON.stringify(active, null, 2));
        setFirebaseStatus('Firebase conectado');
      }
    }
  }, [showSettingsModal]);

  useEffect(() => {
    const unsub = subscribeToAllRooms((loaded) => {
      setRooms(loaded);
      const roomKeys = Object.keys(loaded);
      if (roomKeys.length > 0) {
        setActiveRoomId((prev) => (loaded[prev] ? prev : roomKeys[0]));
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const currentRoom = rooms[activeRoomId];
    if (currentRoom) {
      const dayData = currentRoom.days[activeDayNum];
      setEditTitle(dayData?.title || '');
      setEditMessage(dayData?.message || '');
      setEditSurpriseType(dayData?.surpriseType || 'letter');
      setEditImageUrl(dayData?.imageUrl || '');
      setEditYoutubeUrl(dayData?.youtubeUrl || '');
      setEditCouponText(dayData?.couponText || '');
      setEditCouponCount(dayData?.couponCount || '1+');
      setEditRiddleQuestion(dayData?.riddleQuestion || '');
      setEditRiddleOptions(dayData?.riddleOptions ? dayData.riddleOptions.join('\n') : '');
      setEditRiddleAnswer(dayData?.riddleAnswer || '');
    }
  }, [activeRoomId, activeDayNum, rooms]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveDay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeRoomId, activeDayNum, editTitle, editMessage, editSurpriseType, editImageUrl, editYoutubeUrl, editCouponText, editRiddleQuestion, editRiddleAnswer, rooms]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const correctPin = getAdminPin();
    if (pinInput === correctPin) {
      setIsAuthenticated(true);
      localStorage.setItem('adviento_admin_auth', 'true');
      setPinError('');
    } else {
      setPinError('PIN incorrecto.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('adviento_admin_auth');
  };

  const handleClearDay = async () => {
    const currentRoom = rooms[activeRoomId];
    if (!currentRoom) return;

    const newDays = { ...currentRoom.days };
    delete newDays[activeDayNum];

    const updatedRoom: RoomConfig = {
      ...currentRoom,
      days: newDays,
      updatedAt: new Date().toISOString(),
    };

    setEditTitle('');
    setEditMessage('');
    setEditSurpriseType('letter');
    setEditImageUrl('');
    setEditYoutubeUrl('');
    setEditCouponText('');
    setEditCouponCount('1+');
    setEditRiddleQuestion('');
    setEditRiddleOptions('');
    setEditRiddleAnswer('');

    await saveRoomData(updatedRoom);
    setRooms(getLocalRooms());
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleSaveDay = async () => {
    const currentRoom = rooms[activeRoomId];
    if (!currentRoom) return;

    const isCompletelyEmpty =
      !editTitle.trim() &&
      !editMessage.trim() &&
      !editImageUrl.trim() &&
      !editYoutubeUrl.trim() &&
      !editCouponText.trim() &&
      !editRiddleQuestion.trim();

    const newDays = { ...currentRoom.days };

    const parsedOptions = editRiddleOptions
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (isCompletelyEmpty) {
      delete newDays[activeDayNum];
    } else {
      newDays[activeDayNum] = {
        dayNumber: activeDayNum,
        title: editTitle.trim(),
        message: editMessage.trim(),
        surpriseType: editSurpriseType,
        imageUrl: editImageUrl.trim() || undefined,
        youtubeUrl: editYoutubeUrl.trim() || undefined,
        couponText: editCouponText.trim() || undefined,
        couponCount: editCouponCount.trim() || '1+',
        riddleQuestion: editRiddleQuestion.trim() || undefined,
        riddleOptions: parsedOptions.length > 0 ? parsedOptions : undefined,
        riddleAnswer: editRiddleAnswer.trim() || undefined,
      };
    }

    const updatedRoom: RoomConfig = {
      ...currentRoom,
      days: newDays,
      updatedAt: new Date().toISOString(),
    };

    await saveRoomData(updatedRoom);
    setRooms(getLocalRooms());
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setEditImageUrl(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = newRoomId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanId) return;

    let newRoom: RoomConfig;
    if (cloneFromRoom && rooms[cloneFromRoom]) {
      newRoom = {
        ...JSON.parse(JSON.stringify(rooms[cloneFromRoom])),
        id: cleanId,
        name: newRoomName || `Calendario de ${newRoomRecipient || cleanId}`,
        recipientName: newRoomRecipient || cleanId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } else {
      newRoom = createBlankRoom(
        cleanId,
        newRoomName || `Calendario de ${newRoomRecipient || cleanId}`,
        newRoomRecipient || cleanId
      );
    }

    await saveRoomData(newRoom);
    const updated = getLocalRooms();
    setRooms(updated);
    setActiveRoomId(cleanId);
    setShowNewRoomModal(false);
    setNewRoomId('');
    setNewRoomName('');
    setNewRoomRecipient('');
    setCloneFromRoom('');
  };

  const handleDeleteRoom = async () => {
    if (Object.keys(rooms).length <= 1) {
      alert('Debes conservar al menos una sala.');
      return;
    }

    if (confirm(`¿Eliminar la sala "${activeRoomId}"?`)) {
      await deleteRoomData(activeRoomId);
      const updated = getLocalRooms();
      setRooms(updated);
      setActiveRoomId(Object.keys(updated)[0]);
    }
  };

  const copyShareLink = () => {
    const link = `${window.location.origin}${window.location.pathname}#/room/${activeRoomId}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSavePin = () => {
    if (newPin.trim().length >= 4) {
      setAdminPin(newPin.trim());
      alert('PIN actualizado con éxito');
      setNewPin('');
    } else {
      alert('El PIN debe tener al menos 4 caracteres');
    }
  };

  const handleSaveFirebase = () => {
    try {
      const text = firebaseConfigText.trim();
      if (!text) {
        saveFirebaseConfig(null);
        setFirebaseStatus('Configuración borrada. Modo local activo');
        return;
      }

      let parsed: any = null;

      try {
        parsed = JSON.parse(text);
      } catch {
        const apiKey = text.match(/apiKey\s*:\s*["']([^"']+)["']/)?.[1];
        const authDomain = text.match(/authDomain\s*:\s*["']([^"']+)["']/)?.[1];
        const projectId = text.match(/projectId\s*:\s*["']([^"']+)["']/)?.[1];
        const storageBucket = text.match(/storageBucket\s*:\s*["']([^"']+)["']/)?.[1];
        const messagingSenderId = text.match(/messagingSenderId\s*:\s*["']([^"']+)["']/)?.[1];
        const appId = text.match(/appId\s*:\s*["']([^"']+)["']/)?.[1];

        if (apiKey && projectId) {
          parsed = {
            apiKey,
            authDomain: authDomain || '',
            projectId,
            storageBucket: storageBucket || '',
            messagingSenderId: messagingSenderId || '',
            appId: appId || '',
          };
        }
      }

      if (parsed && parsed.apiKey && parsed.projectId) {
        saveFirebaseConfig(parsed);
        setFirebaseStatus('Firebase conectado correctamente');
        setFirebaseConfigText(JSON.stringify(parsed, null, 2));
      } else {
        setFirebaseStatus('Error: No se encontró apiKey o projectId');
      }
    } catch {
      setFirebaseStatus('Error al procesar la configuración');
    }
  };

  const handleExport = () => {
    const json = exportRoomsJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adviento-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (importRoomsJson(content)) {
        setRooms(getLocalRooms());
        alert('Salas importadas con éxito');
      } else {
        alert('Archivo JSON no válido');
      }
    };
    reader.readAsText(file);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative">
        <SnowEffect active={false} />
        <div className="max-w-sm w-full bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal relative z-10">
          <div className="w-10 h-10 rounded-subtle bg-surfaceRaised border border-borderSubtle flex items-center justify-center mx-auto mb-4 text-secondary">
            <Lock className="w-4 h-4 stroke-[1.5]" />
          </div>

          <h1 className="text-xl font-serif font-medium text-center text-primary mb-1">
            Administración
          </h1>
          <p className="text-xs text-center text-muted mb-6 leading-relaxed">
            Ingresa tu PIN para editar contenidos y crear salas.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-pin-input" className="sr-only">PIN de Acceso</label>
              <input
                id="admin-pin-input"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="PIN"
                autoFocus
                className="w-full h-10 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-center text-sm placeholder:text-muted/50 focus-ring font-mono tnum"
              />
              {pinError && <p className="text-xs text-crimson mt-1.5 text-center font-medium">{pinError}</p>}
            </div>

            <button
              type="submit"
              className="w-full h-10 rounded-subtle bg-crimson hover:bg-crimson-hover text-white text-xs font-medium transition-colors cursor-pointer focus-ring"
            >
              Ingresar al panel
            </button>

            <div className="text-center pt-2">
              <a href="#/" className="text-xs text-muted hover:text-primary transition-colors focus-ring rounded-subtle p-1">
                ← Volver al calendario
              </a>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const currentRoom = rooms[activeRoomId] || null;

  return (
    <div className="min-h-screen bg-canvas text-primary pb-20 relative selection:bg-crimson selection:text-white">
      <Navbar
        roomName="Admin"
        isAdmin={true}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
        <div className="bg-surface border border-borderSubtle rounded-card p-4 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-tactile">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="room-select" className="text-xs text-muted font-medium">
              Sala:
            </label>
            <select
              id="room-select"
              value={activeRoomId}
              onChange={(e) => setActiveRoomId(e.target.value)}
              className="h-8 bg-canvas text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring font-medium cursor-pointer"
            >
              {Object.keys(rooms).map((id) => (
                <option key={id} value={id}>
                  {rooms[id].name} ({id})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowNewRoomModal(true)}
              className="h-8 px-2.5 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary flex items-center gap-1.5 transition-colors cursor-pointer focus-ring"
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Nueva sala</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyShareLink}
              aria-label="Copiar enlace para el destinatario"
              className="h-8 px-3 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary flex items-center gap-1.5 transition-colors cursor-pointer focus-ring"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[1.5]" />
                  <span className="text-emerald-400 font-medium">Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>

            <a
              href={`#/room/${activeRoomId}`}
              target="_blank"
              rel="noreferrer"
              className="h-8 px-2.5 rounded-subtle bg-surface hover:bg-surfaceRaised border border-borderSubtle text-xs text-muted hover:text-primary flex items-center gap-1.5 transition-colors focus-ring"
              title="Abrir vista previa del destinatario"
            >
              <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">Vista previa</span>
            </a>

            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              aria-label="Configuración y respaldos"
              className="w-8 h-8 rounded-subtle bg-surface hover:bg-surfaceRaised border border-borderSubtle text-muted hover:text-primary flex items-center justify-center transition-colors cursor-pointer focus-ring"
              title="Configuración y respaldos"
            >
              <Settings className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={handleDeleteRoom}
              aria-label="Eliminar esta sala"
              className="w-8 h-8 rounded-subtle bg-surface hover:bg-surfaceRaised border border-borderSubtle text-muted hover:text-crimson flex items-center justify-center transition-colors cursor-pointer focus-ring"
              title="Eliminar esta sala"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted font-medium">
              Selecciona el día para editar:
            </span>
            <span className="text-xs font-mono tnum text-secondary">
              Día {activeDayNum} de 24
            </span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {Array.from({ length: 24 }, (_, i) => i + 1).map((day) => {
              const dayData = currentRoom?.days[day];
              const isFilled = !!(dayData?.title || dayData?.message || dayData?.imageUrl || dayData?.youtubeUrl || dayData?.couponText || dayData?.riddleQuestion);
              const isSelected = activeDayNum === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setActiveDayNum(day)}
                  aria-pressed={isSelected}
                  aria-label={`Día ${day}${isFilled ? ', completado' : ''}`}
                  className={`h-9 rounded-subtle font-serif text-base transition-all border flex items-center justify-center relative cursor-pointer focus-ring ${isSelected
                    ? 'bg-gradient-to-b from-[#cf2438] to-[#9e1626] border-[#e85667] text-white font-bold shadow-gift scale-105 z-10'
                    : isFilled
                      ? 'bg-[#3b0d16] border-[#6b1422] text-[#fce3e7] hover:border-[#eed08f]/50'
                      : 'bg-black/25 border-white/10 text-muted/60 hover:text-secondary'
                    }`}
                >
                  <span className="tnum">{day}</span>
                  {isFilled && !isSelected && (
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#eed08f]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-surface border border-borderSubtle rounded-panel p-6 sm:p-7 shadow-modal">
          <div className="flex items-center justify-between border-b border-borderSubtle pb-4 mb-5">
            <div className="flex items-center gap-3">
              <span className="font-serif text-3xl font-normal text-crimson leading-none tnum">
                {activeDayNum}
              </span>
              <div className="h-5 w-[1px] bg-borderSubtle" />
              <div>
                <h2 className="text-sm font-semibold text-primary">
                  Contenido del día {activeDayNum}
                </h2>
                <p className="text-xs text-muted">
                  Sala: {activeRoomId} · Para {currentRoom?.recipientName || 'destinatario'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={activeDayNum <= 1}
                onClick={() => setActiveDayNum(activeDayNum - 1)}
                aria-label="Día anterior"
                className="w-8 h-8 rounded-subtle bg-canvas hover:bg-surfaceRaised text-secondary disabled:opacity-30 disabled:pointer-events-none transition-colors border border-borderSubtle flex items-center justify-center cursor-pointer focus-ring"
                title="Día anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
              <button
                type="button"
                disabled={activeDayNum >= 24}
                onClick={() => setActiveDayNum(activeDayNum + 1)}
                aria-label="Día siguiente"
                className="w-8 h-8 rounded-subtle bg-canvas hover:bg-surfaceRaised text-secondary disabled:opacity-30 disabled:pointer-events-none transition-colors border border-borderSubtle flex items-center justify-center cursor-pointer focus-ring"
                title="Día siguiente"
              >
                <ChevronRight className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="day-title-input" className="block text-xs text-muted font-medium mb-1.5">
                Título del día
              </label>
              <input
                id="day-title-input"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Título o resumen del día"
                className="w-full h-9 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs placeholder:text-muted/50 focus-ring"
              />
            </div>

            <div>
              <label htmlFor="day-message-input" className="block text-xs text-muted font-medium mb-1.5">
                Mensaje o dedicatoria
              </label>
              <textarea
                id="day-message-input"
                rows={4}
                value={editMessage}
                onChange={(e) => setEditMessage(e.target.value)}
                placeholder="Escribí tu dedicatoria o nota..."
                className="w-full bg-canvas text-primary border border-borderSubtle rounded-subtle p-3 text-sm placeholder:text-muted/50 focus-ring leading-relaxed font-serif"
              />
            </div>

            <div>
              <span className="block text-xs text-muted font-medium mb-1.5">
                Tipo de sorpresa adicional
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <button
                  type="button"
                  onClick={() => setEditSurpriseType('letter')}
                  className={`h-8 px-2 rounded-subtle border text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-ring ${editSurpriseType === 'letter'
                    ? 'bg-surfaceRaised border-borderMedium text-primary font-medium'
                    : 'bg-canvas border-borderSubtle text-muted hover:text-secondary'
                    }`}
                >
                  <FileText className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Solo carta</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditSurpriseType('photo')}
                  className={`h-8 px-2 rounded-subtle border text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-ring ${editSurpriseType === 'photo'
                    ? 'bg-surfaceRaised border-borderMedium text-primary font-medium'
                    : 'bg-canvas border-borderSubtle text-muted hover:text-secondary'
                    }`}
                >
                  <Image className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Foto</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditSurpriseType('music')}
                  className={`h-8 px-2 rounded-subtle border text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-ring ${editSurpriseType === 'music'
                    ? 'bg-surfaceRaised border-borderMedium text-primary font-medium'
                    : 'bg-canvas border-borderSubtle text-muted hover:text-secondary'
                    }`}
                >
                  <Music className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Canción</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditSurpriseType('coupon')}
                  className={`h-8 px-2 rounded-subtle border text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-ring ${editSurpriseType === 'coupon'
                    ? 'bg-surfaceRaised border-borderMedium text-primary font-medium'
                    : 'bg-canvas border-borderSubtle text-muted hover:text-secondary'
                    }`}
                >
                  <Ticket className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Cupón</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditSurpriseType('riddle')}
                  className={`h-8 px-2 rounded-subtle border text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-ring ${editSurpriseType === 'riddle'
                    ? 'bg-surfaceRaised border-borderMedium text-primary font-medium'
                    : 'bg-canvas border-borderSubtle text-muted hover:text-secondary'
                    }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Adivinanza</span>
                </button>
              </div>
            </div>

            {editSurpriseType === 'photo' && (
              <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-3">
                <span className="text-xs text-secondary block font-medium">Adjuntar imagen:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="image-file-input" className="block text-[11px] text-muted mb-1">Subir archivo:</label>
                    <input
                      id="image-file-input"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="block w-full text-xs text-muted file:mr-2 file:py-1 file:px-2.5 file:rounded-subtle file:border file:border-borderSubtle file:text-xs file:bg-surfaceRaised file:text-primary cursor-pointer"
                    />
                  </div>
                  <div>
                    <label htmlFor="image-url-input" className="block text-[11px] text-muted mb-1">O pegar URL:</label>
                    <input
                      id="image-url-input"
                      type="text"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs placeholder:text-muted/50 focus-ring"
                    />
                  </div>
                </div>
                {editImageUrl && (
                  <div className="w-24 h-24 rounded-subtle overflow-hidden border border-borderSubtle relative">
                    <img src={editImageUrl} alt="Vista previa de la imagen adjunta" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setEditImageUrl('')}
                      aria-label="Quitar imagen"
                      className="absolute top-1 right-1 p-0.5 rounded bg-black/70 text-white text-[10px] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            {editSurpriseType === 'music' && (
              <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-2">
                <label htmlFor="youtube-url-input" className="text-xs text-secondary block font-medium">
                  Enlace de YouTube:
                </label>
                <input
                  id="youtube-url-input"
                  type="text"
                  value={editYoutubeUrl}
                  onChange={(e) => setEditYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs font-mono placeholder:text-muted/50 focus-ring"
                />
              </div>
            )}

            {editSurpriseType === 'coupon' && (
              <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-3">
                    <label htmlFor="coupon-text-input" className="text-xs text-secondary block mb-1 font-medium">
                      Texto del cupón:
                    </label>
                    <input
                      id="coupon-text-input"
                      type="text"
                      value={editCouponText}
                      onChange={(e) => setEditCouponText(e.target.value)}
                      placeholder="Ej. Vale por un abrazo infinito"
                      className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs placeholder:text-muted/50 focus-ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="coupon-count-input" className="text-xs text-secondary block mb-1 font-medium">
                      Multiplicador:
                    </label>
                    <input
                      id="coupon-count-input"
                      type="text"
                      value={editCouponCount}
                      onChange={(e) => setEditCouponCount(e.target.value)}
                      placeholder="1+, 5+, 100+, ∞"
                      className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs font-mono placeholder:text-muted/50 focus-ring text-center"
                    />
                  </div>
                </div>
              </div>
            )}

            {editSurpriseType === 'riddle' && (
              <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-3">
                <div>
                  <label htmlFor="riddle-q-input" className="text-xs text-secondary block mb-1 font-medium">
                    Pregunta o adivinanza:
                  </label>
                  <input
                    id="riddle-q-input"
                    type="text"
                    value={editRiddleQuestion}
                    onChange={(e) => setEditRiddleQuestion(e.target.value)}
                    placeholder="¿En qué ciudad nació Jesús?"
                    className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs placeholder:text-muted/50 focus-ring"
                  />
                </div>

                <div>
                  <label htmlFor="riddle-options-input" className="text-xs text-secondary block mb-1 font-medium flex items-center justify-between">
                    <span>Opciones múltiples (una por línea):</span>
                    <span className="text-[10px] text-muted font-normal">Opcional para formato trivia</span>
                  </label>
                  <textarea
                    id="riddle-options-input"
                    rows={3}
                    value={editRiddleOptions}
                    onChange={(e) => setEditRiddleOptions(e.target.value)}
                    placeholder="Belén&#10;Nazaret&#10;Jerusalén&#10;Roma"
                    className="w-full bg-surface text-primary border border-borderSubtle rounded-subtle p-2 text-xs font-mono placeholder:text-muted/50 focus-ring"
                  />
                </div>

                <div>
                  <label htmlFor="riddle-a-input" className="text-xs text-secondary block mb-1 font-medium">
                    Respuesta correcta (debe coincidir exactamente con una de las opciones):
                  </label>
                  <input
                    id="riddle-a-input"
                    type="text"
                    value={editRiddleAnswer}
                    onChange={(e) => setEditRiddleAnswer(e.target.value)}
                    placeholder="Belén"
                    className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs placeholder:text-muted/50 focus-ring"
                  />
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-borderSubtle flex items-center justify-between">
              <div>
                {saveToast ? (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium animate-in fade-in">
                    <Check className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>Guardado con éxito</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-muted">
                    Podés apretar <kbd className="px-1.5 py-0.5 rounded bg-canvas border border-borderSubtle font-mono text-[10px]">Ctrl+S</kbd> para guardar
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {currentRoom?.days[activeDayNum] && (
                  <button
                    type="button"
                    onClick={handleClearDay}
                    className="min-h-[38px] px-3 rounded-subtle bg-canvas hover:bg-surfaceRaised border border-borderSubtle text-xs text-muted hover:text-crimson transition-colors cursor-pointer focus-ring"
                    title="Borrar el contenido de este día y dejarlo vacío"
                  >
                    <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>Vaciar día</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveDay}
                  className="min-h-[38px] px-4 rounded-subtle bg-crimson hover:bg-crimson-hover text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer focus-ring shadow-sm"
                >
                  <Save className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Guardar día {activeDayNum}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showNewRoomModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-room-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div className="max-w-md w-full bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal">
            <h3 id="new-room-modal-title" className="text-base font-serif font-medium text-primary mb-1">
              Nueva sala de calendario
            </h3>
            <p className="text-xs text-muted mb-5 leading-relaxed">
              Crea un enlace para otra persona con sus propios 24 días independientes.
            </p>

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label htmlFor="new-room-id" className="block text-xs text-muted font-medium mb-1.5">
                  Identificador de sala (URL)
                </label>
                <div className="flex items-center">
                  <span className="h-9 px-3 text-xs text-muted bg-canvas border border-r-0 border-borderSubtle rounded-l-subtle flex items-center font-mono whitespace-nowrap flex-shrink-0 select-none">
                    #/room/
                  </span>
                  <input
                    id="new-room-id"
                    type="text"
                    required
                    value={newRoomId}
                    onChange={(e) => setNewRoomId(e.target.value)}
                    placeholder="mama, papa, sofia..."
                    className="w-full h-9 bg-canvas text-primary border border-borderSubtle rounded-r-subtle px-3 text-xs font-mono focus-ring"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-room-recipient" className="block text-xs text-muted font-medium mb-1.5">
                  Nombre del destinatario
                </label>
                <input
                  id="new-room-recipient"
                  type="text"
                  required
                  value={newRoomRecipient}
                  onChange={(e) => setNewRoomRecipient(e.target.value)}
                  placeholder="Ej. Mamá"
                  className="w-full h-9 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs focus-ring"
                />
              </div>

              <div>
                <label htmlFor="new-room-title" className="block text-xs text-muted font-medium mb-1.5">
                  Título del calendario
                </label>
                <input
                  id="new-room-title"
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="Ej. Calendario de Mamá"
                  className="w-full h-9 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs focus-ring"
                />
              </div>

              <div>
                <label htmlFor="new-room-clone" className="block text-xs text-muted font-medium mb-1.5">
                  Copiar contenido inicial desde:
                </label>
                <select
                  id="new-room-clone"
                  value={cloneFromRoom}
                  onChange={(e) => setCloneFromRoom(e.target.value)}
                  className="w-full h-9 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs focus-ring cursor-pointer"
                >
                  <option value="">Contenido predeterminado</option>
                  {Object.keys(rooms).map((id) => (
                    <option key={id} value={id}>
                      {rooms[id].name} ({id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-borderSubtle">
                <button
                  type="button"
                  onClick={() => setShowNewRoomModal(false)}
                  className="min-h-[36px] px-4 rounded-subtle bg-canvas hover:bg-surfaceRaised border border-borderSubtle text-xs text-muted hover:text-primary transition-colors cursor-pointer focus-ring"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[36px] px-4 rounded-subtle bg-crimson hover:bg-crimson-hover text-white text-xs font-medium transition-colors cursor-pointer focus-ring"
                >
                  Crear sala
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSettingsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div className="max-w-md w-full bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal space-y-4">
            <h3 id="settings-modal-title" className="text-base font-serif font-medium text-primary">
              Configuración y respaldos
            </h3>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <span className="text-xs text-secondary block font-medium flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Cambiar PIN de administración</span>
              </span>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="Nuevo PIN (mínimo 4 dígitos)"
                  className="flex-1 h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs font-mono focus-ring"
                />
                <button
                  type="button"
                  onClick={handleSavePin}
                  className="h-8 px-3 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary transition-colors cursor-pointer focus-ring"
                >
                  Guardar
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <span className="text-xs text-secondary block font-medium flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Zona horaria del calendario</span>
              </span>
              <p className="text-[11px] text-muted leading-relaxed">
                Define a qué medianoche local se desbloquean los días y el conteo regresivo a Navidad.
              </p>
              <div className="flex gap-2 items-center">
                <select
                  value={selectedTz}
                  onChange={(e) => {
                    const tz = e.target.value;
                    setSelectedTz(tz);
                    setTimezone(tz);
                    setTzSavedNotice(true);
                    setTimeout(() => setTzSavedNotice(false), 2000);
                  }}
                  className="flex-1 h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
                >
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                {tzSavedNotice && (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium whitespace-nowrap animate-in fade-in">
                    <Check className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>Guardada</span>
                  </span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <span className="text-xs text-secondary block font-medium flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Copia de seguridad en archivo</span>
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="h-8 px-2.5 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary flex items-center gap-1.5 transition-colors cursor-pointer focus-ring"
                >
                  <Download className="w-3 h-3 stroke-[1.5]" />
                  <span>Exportar JSON</span>
                </button>
                <label className="h-8 px-2.5 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary flex items-center gap-1.5 cursor-pointer focus-ring">
                  <Upload className="w-3 h-3 stroke-[1.5]" />
                  <span>Importar JSON</span>
                  <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                </label>
              </div>
            </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <span className="text-xs text-secondary block font-medium">
                Sincronización en la nube (Firebase opcional)
              </span>
              <textarea
                rows={3}
                value={firebaseConfigText}
                onChange={(e) => setFirebaseConfigText(e.target.value)}
                placeholder='{"apiKey": "...", "projectId": "..."}'
                className="w-full bg-surface text-primary border border-borderSubtle rounded-subtle p-2 text-xs font-mono focus-ring"
              />
              {firebaseStatus && <p className="text-xs text-muted">{firebaseStatus}</p>}
              <button
                type="button"
                onClick={handleSaveFirebase}
                className="h-8 px-3 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary transition-colors cursor-pointer focus-ring"
              >
                Guardar Firebase
              </button>
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-borderSubtle">
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-crimson hover:underline cursor-pointer"
              >
                Cerrar sesión
              </button>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="min-h-[34px] px-4 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-primary transition-colors cursor-pointer focus-ring"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
