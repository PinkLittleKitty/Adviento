import React, { useState, useEffect } from 'react';
import {
  Plus, Trash2, Copy, Check, Save, Settings,
  Lock, KeyRound, Image, Music, Ticket, HelpCircle,
  FileText, Database, Download, Upload, ChevronLeft, ChevronRight, Eye, ExternalLink, Globe, LogOut, Users, Shield
} from 'lucide-react';
import { RoomConfig, DayContent, ContentType, AdminAuthSession } from '../types';
import {
  getLocalRooms, saveRoomData, deleteRoomData, getAdminPin, setAdminPin,
  getSavedFirebaseConfig, saveFirebaseConfig, exportRoomsJson, importRoomsJson,
  subscribeToAllRooms, getAdminAuthSession, setAdminAuthSession, validateAdminPin
} from '../services/storageService';
import { createBlankRoom } from '../services/defaultData';
import { Navbar } from '../components/Navbar';
import { SnowEffect } from '../components/SnowEffect';
import { getTimezone, setTimezone, COMMON_TIMEZONES } from '../services/timeService';

export const AdminView: React.FC = () => {
  const [authSession, setAuthSession] = useState<AdminAuthSession | null>(() => getAdminAuthSession());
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
  const [copiedCollaboratorLink, setCopiedCollaboratorLink] = useState(false);
  const [showNewRoomModal, setShowNewRoomModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCollaboratorModal, setShowCollaboratorModal] = useState(false);

  const [newRoomId, setNewRoomId] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomRecipient, setNewRoomRecipient] = useState('');
  const [cloneFromRoom, setCloneFromRoom] = useState<string>('');

  const [roomEditPinInput, setRoomEditPinInput] = useState('');
  const [roomEditPinSaved, setRoomEditPinSaved] = useState(false);

  const [newPin, setNewPin] = useState('');
  const [selectedTz, setSelectedTz] = useState(getTimezone());
  const [tzSavedNotice, setTzSavedNotice] = useState(false);
  const [firebaseConfigText, setFirebaseConfigText] = useState('');
  const [firebaseStatus, setFirebaseStatus] = useState<string>('');

  const isMasterAdmin = authSession?.role === 'master';
  const isAuthenticated = !!authSession;

  useEffect(() => {
    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    if (qIndex !== -1) {
      const params = new URLSearchParams(hash.slice(qIndex));
      const roomParam = params.get('room');
      const pinParam = params.get('pin');
      if (pinParam) {
        const validation = validateAdminPin(pinParam, roomParam || undefined);
        if (validation.valid && validation.role) {
          const session: AdminAuthSession = { role: validation.role, roomId: validation.roomId };
          setAdminAuthSession(session);
          setAuthSession(session);
          if (validation.roomId) {
            setActiveRoomId(validation.roomId);
          } else if (roomParam) {
            setActiveRoomId(roomParam);
          }
        }
      } else if (roomParam) {
        setActiveRoomId(roomParam);
      }
    }
  }, []);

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
        if (authSession?.role === 'editor' && authSession.roomId) {
          setActiveRoomId(authSession.roomId);
        } else {
          setActiveRoomId((prev) => (loaded[prev] ? prev : roomKeys[0]));
        }
      }
    });

    return () => unsub();
}, [authSession]);

const visibleRooms: Record<string, RoomConfig> = isMasterAdmin
  ? rooms
  : authSession?.roomId && rooms[authSession.roomId]
    ? { [authSession.roomId]: rooms[authSession.roomId] }
    : rooms;

const currentRoom = visibleRooms[activeRoomId] || rooms[activeRoomId] || null;

useEffect(() => {
  if (currentRoom) {
    setRoomEditPinInput(currentRoom.editPin || '');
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
  }, [activeRoomId, activeDayNum, currentRoom]);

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
    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    const params = qIndex !== -1 ? new URLSearchParams(hash.slice(qIndex)) : new URLSearchParams();
    const roomParam = params.get('room') || undefined;

    const validation = validateAdminPin(pinInput, roomParam);
    if (validation.valid && validation.role) {
      const session: AdminAuthSession = { role: validation.role, roomId: validation.roomId };
      setAdminAuthSession(session);
      setAuthSession(session);
      if (validation.roomId) {
        setActiveRoomId(validation.roomId);
      } else if (roomParam && rooms[roomParam]) {
        setActiveRoomId(roomParam);
      }
      setPinError('');
      setPinInput('');
    } else {
      setPinError('PIN incorrecto o no coincide con ninguna sala.');
    }
  };

  const handleLogout = () => {
    setAdminAuthSession(null);
    setAuthSession(null);
    setPinInput('');
  };

  const handleClearDay = async () => {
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
    if (!isMasterAdmin) return;

    const cleanId = newRoomId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanId) return;

    let newRoom: RoomConfig;
    if (cloneFromRoom && rooms[cloneFromRoom]) {
      newRoom = {
        ...JSON.parse(JSON.stringify(rooms[cloneFromRoom])),
        id: cleanId,
        name: newRoomName || `Calendario de ${newRoomRecipient || cleanId}`,
        recipientName: newRoomRecipient || cleanId,
        editPin: Math.floor(1000 + Math.random() * 9000).toString(),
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
    if (!isMasterAdmin) return;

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

  const copyCollaboratorLink = () => {
    if (!currentRoom) return;
    const pin = currentRoom.editPin || '1224';
    const link = `${window.location.origin}${window.location.pathname}#/admin?room=${activeRoomId}&pin=${pin}`;
    navigator.clipboard.writeText(link);
    setCopiedCollaboratorLink(true);
    setTimeout(() => setCopiedCollaboratorLink(false), 2000);
  };

  const handleSaveRoomEditPin = async () => {
    if (!currentRoom || !isMasterAdmin) return;
    const cleanPin = roomEditPinInput.trim();
    if (cleanPin.length < 3) {
      alert('El PIN de colaborador debe tener al menos 3 caracteres.');
      return;
    }

    const updatedRoom: RoomConfig = {
      ...currentRoom,
      editPin: cleanPin,
      updatedAt: new Date().toISOString(),
    };

    await saveRoomData(updatedRoom);
    setRooms(getLocalRooms());
    setRoomEditPinSaved(true);
    setTimeout(() => setRoomEditPinSaved(false), 2000);
  };

  const handleSavePin = () => {
    if (!isMasterAdmin) return;
    if (newPin.trim().length >= 4) {
      setAdminPin(newPin.trim());
      alert('PIN maestro actualizado con éxito');
      setNewPin('');
    } else {
      alert('El PIN debe tener al menos 4 caracteres');
    }
  };

  const handleSaveFirebase = () => {
    if (!isMasterAdmin) return;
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
    if (!isMasterAdmin) return;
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
    if (!isMasterAdmin) return;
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
    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    const params = qIndex !== -1 ? new URLSearchParams(hash.slice(qIndex)) : new URLSearchParams();
    const targetRoomParam = params.get('room');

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
            {targetRoomParam
              ? `Ingresá el PIN de colaborador de la sala "${targetRoomParam}" o tu PIN maestro.`
              : 'Ingresá el PIN maestro para ver todas las salas o el PIN de tu sala.'}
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
                ← Volver al inicio
              </a>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-primary pb-20 relative selection:bg-crimson selection:text-white">
      <Navbar
        roomName={currentRoom ? currentRoom.name : 'Admin'}
        isAdmin={true}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
        <div className="bg-surface border border-borderSubtle rounded-card p-4 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-tactile">
          <div className="flex flex-wrap items-center gap-2">
            {isMasterAdmin ? (
              <>
                <label htmlFor="room-select" className="text-xs text-muted font-medium">
                  Sala:
                </label>
                <select
                  id="room-select"
                  value={activeRoomId}
                  onChange={(e) => setActiveRoomId(e.target.value)}
                  className="h-8 bg-canvas text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring font-medium cursor-pointer"
                >
                  {Object.keys(visibleRooms).map((id) => (
                    <option key={id} value={id}>
                      {visibleRooms[id].name} ({id})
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
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-serif font-bold text-primary">
                  {currentRoom?.name || activeRoomId}
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-pill bg-[#e8bc66]/20 border border-[#e8bc66]/40 text-[#eed08f] font-semibold">
                  Modo Colaborador
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isMasterAdmin && (
              <button
                type="button"
                onClick={() => setShowCollaboratorModal(true)}
                className="h-8 px-3 rounded-subtle bg-[#e8bc66]/10 hover:bg-[#e8bc66]/20 border border-[#e8bc66]/40 text-xs text-[#eed08f] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer focus-ring"
                title="Configurar y compartir acceso de colaborador para esta sala"
              >
                <Users className="w-3.5 h-3.5 stroke-[1.5]" />
                <span className="hidden sm:inline">Acceso colaborador</span>
              </button>
            )}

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

            {isMasterAdmin && (
              <>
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
              </>
            )}

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              className="h-8 px-2.5 rounded-subtle bg-surface hover:bg-surfaceRaised border border-borderSubtle text-xs text-muted hover:text-crimson flex items-center gap-1 transition-colors cursor-pointer focus-ring"
              title="Cerrar sesión"
            >
              <LogOut className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">Salir</span>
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
                onClick={handleClearDay}
                className="h-8 px-2.5 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-muted hover:text-crimson transition-colors cursor-pointer focus-ring"
                title="Limpiar este día"
              >
                Limpiar día
              </button>

              <button
                type="button"
                onClick={handleSaveDay}
                className="h-8 px-4 rounded-subtle bg-crimson hover:bg-crimson-hover text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer focus-ring"
              >
                <Save className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Guardar (Ctrl+S)</span>
              </button>
            </div>
          </div>

            <div className="space-y-4">
              <div>
                  <label htmlFor="day-title" className="block text-xs font-medium text-secondary mb-1">
                    Título del día (opcional)
                  </label>
                  <input
                    id="day-title"
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder={`Ej. Día ${activeDayNum}`}
                    className="w-full h-9 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs focus-ring"
                  />
              </div>

              <div>
                  <label className="block text-xs font-medium text-secondary mb-1.5">
                    Tipo de sorpresa
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { type: 'letter', label: 'Carta', icon: FileText },
                      { type: 'coupon', label: 'Cupón', icon: Ticket },
                      { type: 'photo', label: 'Foto', icon: Image },
                      { type: 'music', label: 'Música', icon: Music },
                      { type: 'riddle', label: 'Trivia', icon: HelpCircle },
                    ].map(({ type, label, icon: Icon }) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEditSurpriseType(type as ContentType)}
                        className={`h-9 px-3 rounded-subtle border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer focus-ring ${editSurpriseType === type
                            ? 'bg-crimson/20 border-crimson text-primary font-semibold'
                            : 'bg-canvas border-borderSubtle text-muted hover:text-secondary'
                          }`}
                      >
                        <Icon className="w-3.5 h-3.5 stroke-[1.5]" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
              </div>

              <div>
                <label htmlFor="day-message" className="block text-xs font-medium text-secondary mb-1">
                  Mensaje o dedicatoria
                </label>
                <textarea
                  id="day-message"
                  rows={4}
                  value={editMessage}
                  onChange={(e) => setEditMessage(e.target.value)}
                  placeholder="Escribe tu mensaje para este día..."
                  className="w-full bg-canvas text-primary border border-borderSubtle rounded-subtle p-3 text-xs leading-relaxed focus-ring"
                />
              </div>

                    {editSurpriseType === 'coupon' && (
              <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-3">
                <span className="text-xs text-[#eed08f] font-medium flex items-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Configuración del cupón</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-1">
                    <label htmlFor="coupon-count" className="block text-[11px] text-muted mb-1">
                      Multiplicador (ej. 1+, 5+, ∞)
                    </label>
                    <input
                      id="coupon-count"
                      type="text"
                      value={editCouponCount}
                      onChange={(e) => setEditCouponCount(e.target.value)}
                      placeholder="1+"
                      className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs font-mono focus-ring"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="coupon-text" className="block text-[11px] text-muted mb-1">
                      Texto del cupón (ej. Un abrazo gigante, Paseo por el parque)
                    </label>
                    <input
                      id="coupon-text"
                      type="text"
                      value={editCouponText}
                      onChange={(e) => setEditCouponText(e.target.value)}
                      placeholder="Ej. Un desayuno a la cama"
                      className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
                    />
                  </div>
                </div>
              </div>
            )}

              {editSurpriseType === 'photo' && (
                <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-3">
                      <span className="text-xs text-[#eed08f] font-medium flex items-center gap-1.5">
                        <Image className="w-3.5 h-3.5 stroke-[1.5]" />
                        <span>Foto del día</span>
                      </span>
                      <div>
                        <label htmlFor="photo-url" className="block text-[11px] text-muted mb-1">
                          URL de la foto o sube un archivo
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="photo-url"
                            type="text"
                            value={editImageUrl}
                            onChange={(e) => setEditImageUrl(e.target.value)}
                            placeholder="https://ejemplo.com/foto.jpg"
                            className="flex-1 h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
                          />
                          <label className="h-8 px-3 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary flex items-center gap-1.5 cursor-pointer focus-ring">
                            <Upload className="w-3 h-3 stroke-[1.5]" />
                            <span>Subir</span>
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                          </label>
                        </div>
                      </div>
                      {editImageUrl && (
                          <div className="w-32 h-24 rounded-subtle overflow-hidden border border-borderSubtle bg-black/40">
                            <img src={editImageUrl} alt="Vista previa" className="w-full h-full object-cover" />
                          </div>
                )}
                        </div>
                      )}

                      {editSurpriseType === 'music' && (
                        <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-3">
                            <span className="text-xs text-[#eed08f] font-medium flex items-center gap-1.5">
                              <Music className="w-3.5 h-3.5 stroke-[1.5]" />
                              <span>Canción de YouTube</span>
                            </span>
                            <div>
                              <label htmlFor="youtube-url" className="block text-[11px] text-muted mb-1">
                                Enlace de YouTube
                              </label>
                              <input
                                id="youtube-url"
                                type="text"
                                value={editYoutubeUrl}
                                onChange={(e) => setEditYoutubeUrl(e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=..."
                                className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
                              />
                            </div>
                          </div>
            )}

                          {editSurpriseType === 'riddle' && (
                            <div className="p-4 rounded-card bg-canvas border border-borderSubtle space-y-3">
                              <span className="text-xs text-[#eed08f] font-medium flex items-center gap-1.5">
                                <HelpCircle className="w-3.5 h-3.5 stroke-[1.5]" />
                                <span>Trivia o Adivinanza</span>
                              </span>
                              <div>
                                  <label htmlFor="riddle-q" className="block text-[11px] text-muted mb-1">
                                    Pregunta
                                  </label>
                                  <input
                                    id="riddle-q"
                                    type="text"
                                    value={editRiddleQuestion}
                                    onChange={(e) => setEditRiddleQuestion(e.target.value)}
                                    placeholder="Ej. ¿En qué lugar nos dimos el primer abrazo?"
                                    className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
                                  />
                              </div>
                              <div>
                                  <label htmlFor="riddle-opts" className="block text-[11px] text-muted mb-1">
                                    Opciones de respuesta (una por línea)
                                  </label>
                                  <textarea
                                    id="riddle-opts"
                                    rows={3}
                                    value={editRiddleOptions}
                                    onChange={(e) => setEditRiddleOptions(e.target.value)}
                                    placeholder="Opción A&#10;Opción B&#10;Opción C"
                                    className="w-full bg-surface text-primary border border-borderSubtle rounded-subtle p-2 text-xs focus-ring"
                                  />
                              </div>
                              <div>
                                  <label htmlFor="riddle-ans" className="block text-[11px] text-muted mb-1">
                                    Respuesta correcta (debe coincidir exactamente con una de las opciones)
                                  </label>
                                  <input
                                    id="riddle-ans"
                                    type="text"
                                    value={editRiddleAnswer}
                                    onChange={(e) => setEditRiddleAnswer(e.target.value)}
                                    placeholder="Opción correcta"
                                    className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
                                  />
                              </div>
                            </div>
                          )}
                        </div>
        </div>
                  </div>

                    {saveToast && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="fixed bottom-6 right-6 z-50 p-3.5 rounded-card bg-[#1a0408] border border-[#e8bc66]/50 text-white shadow-modal flex items-center gap-2 animate-in fade-in"
                      >
                        <Check className="w-4 h-4 text-emerald-400 stroke-[2]" />
                        <span className="text-xs font-medium">Cambios guardados con éxito</span>
                      </div>
                    )}

                    {showCollaboratorModal && isMasterAdmin && currentRoom && (
                      <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="collaborator-modal-title"
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-sm animate-in fade-in duration-150"
                      >
                        <div className="max-w-md w-full bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal space-y-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#e8bc66]/10 border border-[#e8bc66]/30 flex items-center justify-center text-[#eed08f]">
                              <Users className="w-4 h-4 stroke-[1.5]" />
                            </div>
                            <div>
                              <h3 id="collaborator-modal-title" className="text-base font-serif font-medium text-primary">
                                Acceso de Colaborador
                              </h3>
                              <p className="text-xs text-muted">
                                Sala: <strong className="text-primary">{currentRoom.name}</strong> ({activeRoomId})
                              </p>
                            </div>
                          </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2.5">
              <span className="text-xs text-secondary font-medium block">
                ¿Cómo funciona?
              </span>
              <p className="text-xs text-muted leading-relaxed">
                Comparte este PIN o enlace con la persona a quien quieras permitirle editar <strong>únicamente este calendario</strong>. No podrá ver ni editar tus otras salas.
              </p>
            </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <label htmlFor="room-edit-pin" className="text-xs text-secondary font-medium block flex items-center justify-between">
                <span>PIN de colaborador para esta sala:</span>
                {roomEditPinSaved && (
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[2]" />
                    PIN actualizado
                  </span>
                )}
              </label>
              <div className="flex gap-2">
                <input
                  id="room-edit-pin"
                  type="text"
                  value={roomEditPinInput}
                  onChange={(e) => setRoomEditPinInput(e.target.value)}
                  placeholder="PIN"
                  className="flex-1 h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs font-mono focus-ring"
                />
                <button
                  type="button"
                  onClick={handleSaveRoomEditPin}
                  className="h-8 px-3 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary hover:text-primary transition-colors cursor-pointer focus-ring"
                >
                  Guardar PIN
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <span className="text-xs text-secondary font-medium block">
                Enlace directo para el colaborador:
              </span>
              <button
                type="button"
                onClick={copyCollaboratorLink}
                className="w-full h-9 px-3 rounded-subtle bg-gradient-to-r from-[#cf2438] to-[#9e1626] hover:brightness-110 text-white text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer focus-ring shadow-sm"
              >
                {copiedCollaboratorLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300 stroke-[2.5]" />
                    <span>¡Enlace copiado al portapapeles!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Copiar enlace de colaborador</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-muted text-center pt-1">
                Al abrir este enlace, tu colaborador entra directamente a editar esta sala sin ver nada más.
              </p>
            </div>

            <div className="pt-2 flex justify-end border-t border-borderSubtle">
              <button
                type="button"
                onClick={() => setShowCollaboratorModal(false)}
                className="min-h-[34px] px-4 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-primary transition-colors cursor-pointer focus-ring"
              >
                Cerrar
              </button>
            </div>
          </div>
                        </div>
                    )}

                      { showNewRoomModal && isMasterAdmin && (
                        <div
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="new-room-modal-title"
                          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-sm animate-in fade-in duration-150"
                        >
                              <div className="max-w-md w-full bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal space-y-4">
                                <h3 id="new-room-modal-title" className="text-base font-serif font-medium text-primary">
                                  Crear nueva sala de calendario
                                </h3>

                                  <form onSubmit={handleCreateRoom} className="space-y-3.5">
                                    <div>
                                      <label htmlFor="new-room-id" className="block text-xs text-muted font-medium mb-1.5">
                                        Identificador de la sala (código para la URL)
                                      </label>
                                      <input
                                        id="new-room-id"
                                        type="text"
                                        required
                                        value={newRoomId}
                                        onChange={(e) => setNewRoomId(e.target.value)}
                                        placeholder="Ej. mama, carlos, familia"
                                        className="w-full h-9 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs font-mono focus-ring"
                                      />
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

                            { showSettingsModal && isMasterAdmin && (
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
                                      <span>Cambiar PIN maestro de administración</span>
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
