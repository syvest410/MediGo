import React from 'react';
import { useAccessibleModal } from '../../lib/useAccessibleModal';
import { Lock, ShieldCheck, UserRound, X } from 'lucide-react';
import { User } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface LoginPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onSelectUser?: (user: User, preferredViewMode?: 'DRIVER_MOBILE' | 'DISPATCH_DASHBOARD' | 'CLIENT_PORTAL' | 'LEGAL_COMPLIANCE') => void;
  onRegisterUser?: (newUser: User) => void;
}

export const LoginPortalModal: React.FC<LoginPortalModalProps> = ({ isOpen, onClose, currentUser }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  const { dialogRef } = useAccessibleModal({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="account-session-title">
      <div ref={dialogRef} tabIndex={-1} role="document" className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl space-y-5">
        <header className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="account-session-title" className="font-bold text-lg flex items-center gap-2">
              <Lock className="h-5 w-5 text-emerald-400"/>
              {isDe ? 'Angemeldete Sitzung' : 'Authenticated session'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {isDe ? 'Konten und Rollen werden ausschließlich serverseitig verwaltet.' : 'Accounts and roles are managed and verified by the server only.'}
            </p>
          </div>
          <button onClick={onClose} aria-label={isDe ? 'Schließen' : 'Close'} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="h-5 w-5"/>
          </button>
        </header>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex gap-3">
          <div className="rounded-xl bg-slate-900 border border-slate-700 p-3 text-emerald-400">
            <UserRound className="h-5 w-5"/>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-white truncate">{currentUser?.name || (isDe ? 'Keine Sitzung' : 'No active session')}</p>
            <p className="text-xs text-slate-400 break-all">{currentUser?.email || '—'}</p>
            <p className="text-xs text-emerald-300 font-mono mt-1">{currentUser?.role || '—'}</p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-700/50 bg-amber-950/25 p-4 space-y-2">
          <p className="flex items-center gap-2 text-sm font-bold text-amber-200">
            <ShieldCheck className="h-4 w-4"/> {isDe ? 'Keine Demo-Rollen und keine Selbstregistrierung' : 'No demo roles or self-registration'}
          </p>
          <p className="text-xs leading-5 text-amber-100/80">
            {isDe
              ? 'Die frühere Demo-Benutzerliste und die lokale Rollenumschaltung wurden entfernt. Ein Benutzer kann seine Rolle nicht im Browser wechseln. Konten werden vom Administrator eingerichtet; Berechtigungen prüft der Server.'
              : 'The former demo-user list and local role switching have been removed. Users cannot change roles in the browser. Accounts are provisioned by an administrator; the server enforces permissions.'}
          </p>
        </div>

        <div className="flex justify-end">
          <button onClick={onClose} className="rounded-xl bg-slate-700 hover:bg-slate-600 px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]">
            {isDe ? 'Schließen' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
