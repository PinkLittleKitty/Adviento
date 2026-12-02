import React, { useState, useEffect, useRef } from 'react';
import { User } from 'firebase/auth';
import {
  Plus, Trash2, Copy, Check, Save, Settings,
  Lock, Image, Music, Ticket, HelpCircle,
  FileText, Database, Download, Upload, Eye, Globe, LogOut, Users,
  Shield, UserPlus, Mail
} from 'lucide-react';
import { RoomConfig, DayContent, ContentType, RoomAccessConfig, AdminRole } from '../types';
import {
  getLocalRooms, saveRoomData, saveDayData, deleteRoomData,
  getSavedFirebaseConfig, saveFirebaseConfig, exportRoomsJson, importRoomsJson,
  subscribeToAllRooms, subscribeToCollaboratorRooms, subscribeToRoomAccess,
  saveRoomAccess, resolveMasterOwner
} from '../services/storageService';
import {
  subscribeToAuthState, signInWithGoogle, signInWithEmail,
  registerWithEmail, signOutUser, friendlyAuthError
} from '../services/authService';
import { createBlankRoom } from '../services/defaultData';
import { Navbar } from '../components/Navbar';
import { SnowEffect } from '../components/SnowEffect';
import { getTimezone, setTimezone, COMMON_TIMEZONES } from '../services/timeService';
import { compressImageFile } from '../utils/imageCompressor';

export const AdminView: React.FC = () => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [role, setRole] = useState<AdminRole>('none');
  const [roleLoading, setRoleLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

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

  const [saveToast, setSaveToast] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCollaboratorLink, setCopiedCollaboratorLink] = useState(false);
  const [showNewRoomModal, setShowNewRoomModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCollaboratorModal, setShowCollaboratorModal] = useState(false);

  const [newRoomId, setNewRoomId] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomRecipient, setNewRoomRecipient] = useState('');
  const [cloneFromRoom, setCloneFromRoom] = useState<string>('');

  const [roomAccess, setRoomAccess] = useState<RoomAccessConfig | null>(null);
  const [newCollabEmail, setNewCollabEmail] = useState('');
  const [newCollabName, setNewCollabName] = useState('');
  const [collabSaving, setCollabSaving] = useState(false);
  const [collabNotice, setCollabNotice] = useState<string | null>(null);

  const [selectedTz, setSelectedTz] = useState(getTimezone());
  const [tzSavedNotice, setTzSavedNotice] = useState(false);
  const [firebaseConfigText, setFirebaseConfigText] = useState('');
  const [firebaseStatus, setFirebaseStatus] = useState<string>('');

  const isMasterAdmin = role === 'master';
  const isAuthenticated = !!authUser;

  const loadedDaySignatureRef = useRef<string>('');

  useEffect(() => {
    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    if (qIndex !== -1) {
      const params = new URLSearchParams(hash.slice(qIndex));
      const roomParam = params.get('room');
      if (roomParam) {
        setActiveRoomId(roomParam);
      }
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeToAuthState((user) => {
      setAuthUser(user);
      setAuthLoading(false);
      if (!user) {
        setRole('none');
        setRooms({});
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authUser) return;
    let cancelled = false;
    setRoleLoading(true);

    resolveMasterOwner(authUser.uid, authUser.email).then((res) => {
      if (cancelled) return;
      if (res.error) {
        setAuthError(`Error de permisos en Firestore: ${res.error}`);
        setRole('none');
        setRoleLoading(false);
        return;
      }
      if (res.isMaster) {
        setRole('master');
        setRoleLoading(false);
        if (res.claimedNow) {
          setSaveToast({
            ok: true,
            message: 'Cuenta registrada como administradora principal.',
          });
          setTimeout(() => setSaveToast(null), 4000);
        }
      } else {
        setRole('editor');
        setRoleLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authUser]);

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
    if (!authUser || role === 'none' || roleLoading) return;

    if (role === 'master') {
      const unsub = subscribeToAllRooms((loaded) => {
        setRooms(loaded);
        const roomKeys = Object.keys(loaded);
        if (roomKeys.length > 0) {
          setActiveRoomId((prev) => (loaded[prev] ? prev : roomKeys[0]));
        }
      });
      return () => unsub();
    }

    const unsub = subscribeToCollaboratorRooms(authUser.email || '', (loaded) => {
      setRooms(loaded);
      const roomKeys = Object.keys(loaded);
      if (roomKeys.length > 0) {
        setActiveRoomId((prev) => (loaded[prev] ? prev : roomKeys[0]));
      }
    });
    return () => unsub();
  }, [authUser, role, roleLoading]);

  useEffect(() => {
    if (!isMasterAdmin || !activeRoomId) {
      setRoomAccess(null);
      return;
    }
    const unsub = subscribeToRoomAccess(activeRoomId, (access) => {
      setRoomAccess(access);
    });
    return () => unsub();
  }, [isMasterAdmin, activeRoomId]);

  const visibleRooms: Record<string, RoomConfig> = rooms;
  const currentRoom = visibleRooms[activeRoomId] || null;

  useEffect(() => {
    if (currentRoom) {
      const dayData = currentRoom.days[activeDayNum];
      const signature = `${currentRoom.id}:${activeDayNum}:${JSON.stringify(dayData ?? null)}`;
      if (loadedDaySignatureRef.current === signature) {
        return;
      }
      loadedDaySignatureRef.current = signature;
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
  }, [activeRoomId, activeDayNum, editTitle, editMessage, editSurpriseType, editImageUrl, editYoutubeUrl, editCouponText, editCouponCount, editRiddleQuestion, editRiddleOptions, editRiddleAnswer, rooms]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        await registerWithEmail(emailInput, passwordInput);
      } else {
        await signInWithEmail(emailInput, passwordInput);
      }
      setPasswordInput('');
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    setAuthError('');
    setPasswordInput('');
  };

  const handleClearDay = async () => {
    if (!currentRoom) return;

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

    loadedDaySignatureRef.current = `${currentRoom.id}:${activeDayNum}:null`;
    const result = await saveDayData(currentRoom, activeDayNum, null, authUser?.uid);
    if (isMasterAdmin) {
      setRooms(getLocalRooms());
    }
    setSaveToast(
      result.synced
        ? { ok: true, message: 'Cambios guardados y sincronizados' }
        : { ok: false, message: `Error al sincronizar: ${result.error || 'sin permisos o sin conexión'}` }
    );
    setTimeout(() => setSaveToast(null), result.synced ? 2500 : 6000);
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

    const parsedOptions = editRiddleOptions
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const dayContent: DayContent | null = isCompletelyEmpty
      ? null
      : {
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

    loadedDaySignatureRef.current = `${currentRoom.id}:${activeDayNum}:${JSON.stringify(dayContent)}`;
    const result = await saveDayData(currentRoom, activeDayNum, dayContent, authUser?.uid);
    if (isMasterAdmin) {
      setRooms(getLocalRooms());
    }
    setSaveToast(
      result.synced
        ? { ok: true, message: 'Cambios guardados y sincronizados' }
        : { ok: false, message: `Error al sincronizar: ${result.error || 'sin permisos o sin conexión'}` }
    );
    setTimeout(() => setSaveToast(null), result.synced ? 2500 : 6000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressImageFile(file);
      setEditImageUrl(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setEditImageUrl(base64);
      };
      reader.readAsDataURL(file);
    }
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
        ownerUid: authUser?.uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } else {
      newRoom = createBlankRoom(
        cleanId,
        newRoomName || `Calendario de ${newRoomRecipient || cleanId}`,
        newRoomRecipient || cleanId,
        authUser?.uid
      );
    }

    const result = await saveRoomData(newRoom, authUser?.uid);
    const updated = getLocalRooms();
    setRooms(updated);
    setActiveRoomId(cleanId);
    setShowNewRoomModal(false);
    setNewRoomId('');
    setNewRoomName('');
    setNewRoomRecipient('');
    setCloneFromRoom('');
    if (!result.synced) {
      setSaveToast({ ok: false, message: `Error al crear sala en la nube: ${result.error || 'sin permisos'}` });
      setTimeout(() => setSaveToast(null), 6000);
    }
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
    const link = `${window.location.origin}${window.location.pathname}#/admin?room=${activeRoomId}`;
    navigator.clipboard.writeText(link);
    setCopiedCollaboratorLink(true);
    setTimeout(() => setCopiedCollaboratorLink(false), 2000);
  };

  const buildBaseAccess = (): RoomAccessConfig => ({
    roomId: activeRoomId,
    ownerUid: authUser?.uid || '',
    ownerEmail: (authUser?.email || '').toLowerCase(),
    collaboratorsEnabled: roomAccess?.collaboratorsEnabled ?? false,
    collaboratorEmails: roomAccess?.collaboratorEmails ?? [],
    collaborators: roomAccess?.collaborators ?? [],
    updatedAt: new Date().toISOString(),
  });

  const handleToggleCollaborators = async () => {
    if (!isMasterAdmin || !authUser || !currentRoom) return;
    setCollabSaving(true);
    setCollabNotice(null);
    const base = buildBaseAccess();
    const nextEnabled = !base.collaboratorsEnabled;
    const res = await saveRoomAccess({
      ...base,
      collaboratorsEnabled: nextEnabled,
    });
    setCollabSaving(false);
    if (!res.synced) {
      setCollabNotice(`Error: ${res.error || 'No se pudo actualizar'}`);
    } else {
      setCollabNotice(nextEnabled ? 'Colaboradores activados para esta sala.' : 'Colaboradores desactivados. Solo vos podés editar.');
      setTimeout(() => setCollabNotice(null), 3000);
    }
  };

  const handleAddCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMasterAdmin || !authUser || !currentRoom) return;
    const normalized = newCollabEmail.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      setCollabNotice('Ingresá un correo electrónico válido.');
      return;
    }

    const base = buildBaseAccess();
    if (base.collaboratorEmails.includes(normalized)) {
      setCollabNotice('Ese correo ya está en la lista de colaboradores.');
      return;
    }

    setCollabSaving(true);
    setCollabNotice(null);
    const res = await saveRoomAccess({
      ...base,
      collaboratorsEnabled: true,
      collaboratorEmails: [...base.collaboratorEmails, normalized],
      collaborators: [
        ...base.collaborators,
        {
          email: normalized,
          name: newCollabName.trim() || undefined,
          addedAt: new Date().toISOString(),
        },
      ],
    });
    setCollabSaving(false);

    if (res.synced) {
      setNewCollabEmail('');
      setNewCollabName('');
      setCollabNotice('Colaborador agregado con éxito.');
      setTimeout(() => setCollabNotice(null), 3000);
    } else {
      setCollabNotice(`Error al guardar: ${res.error || 'sin permisos'}`);
    }
  };

  const handleRemoveCollaborator = async (emailToRemove: string) => {
    if (!isMasterAdmin || !authUser || !currentRoom) return;
    const normalized = emailToRemove.toLowerCase();
    setCollabSaving(true);
    setCollabNotice(null);
    const base = buildBaseAccess();
    const remainingEmails = base.collaboratorEmails.filter((e) => e !== normalized);
    const remainingEntries = base.collaborators.filter((c) => c.email.toLowerCase() !== normalized);
    const res = await saveRoomAccess({
      ...base,
      collaboratorEmails: remainingEmails,
      collaborators: remainingEntries,
    });
    setCollabSaving(false);
    if (res.synced) {
      setCollabNotice(`Acceso revocado para ${normalized}.`);
      setTimeout(() => setCollabNotice(null), 3000);
    } else {
      setCollabNotice(`Error al revocar: ${res.error || 'sin permisos'}`);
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

  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative">
        <SnowEffect active={false} />
        <p className="text-sm font-serif text-[#eed08f]/85 animate-pulse">
          Verificando sesión...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    const params = qIndex !== -1 ? new URLSearchParams(hash.slice(qIndex)) : new URLSearchParams();
    const targetRoomParam = params.get('room');

    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative">
        <SnowEffect active={false} />
        <div className="max-w-sm w-full bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal relative z-10 space-y-5">
          <div className="text-center">
            <div className="w-10 h-10 rounded-subtle bg-surfaceRaised border border-borderSubtle flex items-center justify-center mx-auto mb-3 text-[#eed08f]">
              <Shield className="w-4 h-4 stroke-[1.5]" />
            </div>
            <h1 className="text-xl font-serif font-medium text-primary mb-1">
              Administración
            </h1>
            <p className="text-xs text-muted leading-relaxed">
              {targetRoomParam
                ? `Iniciá sesión con tu cuenta autorizada para editar la sala "${targetRoomParam}".`
                : 'Iniciá sesión con tu cuenta de administrador o colaborador autorizado.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={authBusy}
            className="w-full h-10 rounded-subtle bg-white text-[#1a1a1a] hover:bg-white/90 disabled:opacity-50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer focus-ring shadow-sm"
          >
            <span>Continuar con Google</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-borderSubtle" />
            <span className="text-[11px] text-muted">o con correo</span>
            <div className="flex-1 h-px bg-borderSubtle" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div>
              <label htmlFor="admin-email-input" className="sr-only">Correo electrónico</label>
              <input
                id="admin-email-input"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="tu@correo.com"
                autoComplete="email"
                className="w-full h-10 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs placeholder:text-muted/50 focus-ring"
              />
            </div>

            <div>
              <label htmlFor="admin-password-input" className="sr-only">Contraseña</label>
              <input
                id="admin-password-input"
                type="password"
                required
                minLength={6}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Contraseña (mín. 6 caracteres)"
                autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                className="w-full h-10 bg-canvas text-primary border border-borderSubtle rounded-subtle px-3 text-xs placeholder:text-muted/50 focus-ring"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-400 bg-red-950/40 border border-red-500/30 rounded-subtle p-2.5 text-center leading-relaxed">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full h-10 rounded-subtle bg-crimson hover:bg-crimson-hover disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer focus-ring"
            >
              {authBusy
                ? 'Ingresando...'
                : authMode === 'register'
                  ? 'Crear cuenta'
                  : 'Iniciar sesión'}
            </button>

            <div className="flex items-center justify-between pt-1 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                }}
                className="text-[#eed08f] hover:underline cursor-pointer"
              >
                {authMode === 'login' ? '¿No tenés cuenta? Crear una' : '¿Ya tenés cuenta? Iniciar sesión'}
              </button>
              <a href="#/" className="text-muted hover:text-primary transition-colors">
                ← Inicio
              </a>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (!isMasterAdmin && Object.keys(visibleRooms).length === 0) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative">
        <SnowEffect active={false} />
        <div className="max-w-sm w-full bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal relative z-10 text-center space-y-4">
          <div className="w-10 h-10 rounded-subtle bg-surfaceRaised border border-borderSubtle flex items-center justify-center mx-auto text-red-400">
            <Lock className="w-4 h-4 stroke-[1.5]" />
          </div>
          <h1 className="text-lg font-serif font-medium text-primary">
            Sin permisos de edición
          </h1>
          <p className="text-xs text-muted leading-relaxed">
            Iniciaste sesión como <strong className="text-primary">{authUser?.email}</strong>, pero esta cuenta no tiene acceso de administrador ni está autorizada como colaboradora en ninguna sala.
          </p>
          {authError && (
            <p className="text-xs text-red-400 bg-red-950/40 border border-red-500/30 rounded-subtle p-2.5 leading-relaxed">
              {authError}
            </p>
          )}
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full h-9 rounded-subtle bg-crimson hover:bg-crimson-hover text-white text-xs font-medium transition-colors cursor-pointer focus-ring"
            >
              Cerrar sesión y cambiar de cuenta
            </button>
            <a
              href="#/"
              className="w-full h-9 rounded-subtle bg-surfaceRaised hover:bg-surfaceHighlight border border-borderSubtle text-xs text-secondary flex items-center justify-center transition-colors"
            >
              Volver al inicio
            </a>
          </div>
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
          className={`fixed bottom-6 right-6 z-50 max-w-sm p-3.5 rounded-card bg-[#1a0408] border text-white shadow-modal flex items-center gap-2 animate-in fade-in ${
            saveToast.ok ? 'border-[#e8bc66]/50' : 'border-red-400/70'
          }`}
        >
          <Check className={`w-4 h-4 stroke-[2] flex-shrink-0 ${saveToast.ok ? 'text-emerald-400' : 'text-red-400'}`} />
          <span className="text-xs font-medium">{saveToast.message}</span>
        </div>
      )}

      {showCollaboratorModal && isMasterAdmin && currentRoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="collaborator-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div className="max-w-md w-full max-h-[90vh] overflow-y-auto bg-surface border border-borderMedium rounded-panel p-6 sm:p-7 shadow-modal space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#e8bc66]/10 border border-[#e8bc66]/30 flex items-center justify-center text-[#eed08f]">
                <Users className="w-4 h-4 stroke-[1.5]" />
              </div>
              <div>
                <h3 id="collaborator-modal-title" className="text-base font-serif font-medium text-primary">
                  Colaboradores autorizados
                </h3>
                <p className="text-xs text-muted">
                  Sala: <strong className="text-primary">{currentRoom.name}</strong> ({activeRoomId})
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle flex items-center justify-between gap-3">
              <div>
                <span className="text-xs text-primary font-medium block">
                  Permitir colaboradores
                </span>
                <span className="text-[11px] text-muted leading-snug block mt-0.5">
                  {roomAccess?.collaboratorsEnabled
                    ? 'Solo los correos en la lista pueden editar los días.'
                    : 'Desactivado. Solo tu cuenta puede editar esta sala.'}
                </span>
              </div>
              <button
                type="button"
                disabled={collabSaving}
                onClick={handleToggleCollaborators}
                className={`h-8 px-3 rounded-pill text-xs font-medium border transition-colors cursor-pointer flex-shrink-0 ${
                  roomAccess?.collaboratorsEnabled
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                    : 'bg-surfaceRaised border-borderSubtle text-muted hover:text-primary'
                }`}
              >
                {roomAccess?.collaboratorsEnabled ? 'Activado' : 'Desactivado'}
              </button>
            </div>

            <form onSubmit={handleAddCollaborator} className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2.5">
              <span className="text-xs text-secondary font-medium flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Autorizar nuevo colaborador</span>
              </span>
              <input
                type="email"
                required
                value={newCollabEmail}
                onChange={(e) => setNewCollabEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCollabName}
                  onChange={(e) => setNewCollabName(e.target.value)}
                  placeholder="Nombre (opcional)"
                  className="flex-1 h-8 bg-surface text-primary border border-borderSubtle rounded-subtle px-2.5 text-xs focus-ring"
                />
                <button
                  type="submit"
                  disabled={collabSaving}
                  className="h-8 px-3.5 rounded-subtle bg-crimson hover:bg-crimson-hover disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer focus-ring"
                >
                  Agregar
                </button>
              </div>
            </form>

            {collabNotice && (
              <p className="text-xs text-[#eed08f] bg-[#e8bc66]/10 border border-[#e8bc66]/30 rounded-subtle px-3 py-2">
                {collabNotice}
              </p>
            )}

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <span className="text-xs text-secondary font-medium block">
                Lista de colaboradores ({roomAccess?.collaborators?.length || 0})
              </span>
              {roomAccess && roomAccess.collaborators.length > 0 ? (
                <div className="space-y-1.5">
                  {roomAccess.collaborators.map((collab) => (
                    <div
                      key={collab.email}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-subtle bg-surface border border-borderSubtle"
                    >
                      <div className="min-w-0">
                        <div className="text-xs text-primary truncate flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-muted flex-shrink-0" />
                          <span className="truncate">{collab.email}</span>
                        </div>
                        {collab.name && (
                          <span className="text-[11px] text-muted block truncate">{collab.name}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={collabSaving}
                        onClick={() => handleRemoveCollaborator(collab.email)}
                        className="h-7 px-2 rounded-subtle bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 text-rose-300 text-[11px] flex items-center gap-1 cursor-pointer flex-shrink-0"
                        title="Revocar acceso"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Revocar</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted italic">
                  No hay colaboradores agregados. Solo vos podés editar esta sala.
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-2">
              <span className="text-xs text-secondary font-medium block">
                Enlace para colaboradores autorizados:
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
                    <span>Copiar enlace de acceso</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-muted text-center pt-1 leading-relaxed">
                Quien abra este enlace deberá iniciar sesión con uno de los correos que autorizaste arriba. Nadie más podrá entrar ni editar.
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

      {showNewRoomModal && isMasterAdmin && (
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

      {showSettingsModal && isMasterAdmin && (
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

            <div className="p-3.5 rounded-card bg-canvas border border-borderSubtle space-y-1.5">
              <span className="text-xs text-secondary block font-medium flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400 stroke-[1.5]" />
                <span>Cuenta administradora</span>
              </span>
              <p className="text-xs text-primary font-mono truncate">
                {authUser?.email || authUser?.uid}
              </p>
              <p className="text-[11px] text-muted leading-relaxed">
                Protegido con Firebase Authentication y reglas de Firestore. Nadie sin autorización puede modificar tus calendarios.
              </p>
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
