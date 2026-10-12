import React, { useState } from 'react';
import { 
  Building2, 
  Truck, 
  ShieldCheck, 
  ArrowRight, 
  Lock, 
  MapPin, 
  Thermometer, 
  Zap, 
  Compass, 
  Globe, 
  Sun, 
  Moon, 
  Smartphone, 
  CheckCircle2, 
  Search, 
  ChevronRight 
} from 'lucide-react';
import { Role, User } from '../../types';
import { INITIAL_USERS } from '../../lib/db';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { LegalFooter } from '../Legal/LegalFooter';
import medigoLogoImg from '../../assets/images/medigo_logo_1785514597465.jpg';
import medigoHeroDayImg from '../../assets/images/medigo_hero_day_1785704976788.jpg';
import medigoHeroNightImg from '../../assets/images/medigo_hero_night_1785704992896.jpg';
import medigoNightImg from '../../assets/images/medigo_night_fleet_1785703838127.jpg';

interface HomePageLandingProps {
  onLogin: (user: User, viewMode: 'DRIVER_MOBILE' | 'DISPATCH_DASHBOARD' | 'CLIENT_PORTAL' | 'PATIENT_TRACKING') => void;
  onOpenMobileInstall?: () => void;
  isNightShift?: boolean;
  onToggleNightShift?: () => void;
  onNavigate?: (path: string) => void;
}

export const HomePageLanding: React.FC<HomePageLandingProps> = ({
  onLogin,
  onOpenMobileInstall,
  isNightShift = false,
  onToggleNightShift,
  onNavigate = (_path: string) => {},
}) => {
  const { language, toggleLanguage, t } = useLanguage();
  const isDe = language === 'de';
  const { login } = useAuth();

  const [selectedRole, setSelectedRole] = useState<Role>('CLIENT_CLINIC');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [contractInput, setContractInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const result = await login(emailInput.trim(), passwordInput);
      if (result.success) {
        let viewMode: 'DRIVER_MOBILE' | 'DISPATCH_DASHBOARD' | 'CLIENT_PORTAL' = 'DISPATCH_DASHBOARD';
        if (selectedRole === 'CLIENT_CLINIC') viewMode = 'CLIENT_PORTAL';
        if (selectedRole === 'DRIVER') viewMode = 'DRIVER_MOBILE';
        const user = INITIAL_USERS.find(u => u.email.toLowerCase() === emailInput.trim().toLowerCase()) || INITIAL_USERS[0];
        onLogin(user, viewMode);
      } else {
        setLoginError(result.error || (isDe ? 'Anmeldung fehlgeschlagen' : 'Authentication failed'));
      }
    } catch (e: any) {
      setLoginError(e.message || 'Login error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    const formCard = document.getElementById('login-form-card');
    formCard?.scrollIntoView({ behavior: 'smooth' });
  };

  const loginRoles: Role[] = ['CLIENT_CLINIC', 'DRIVER', 'DISPATCHER'];
  const handleRoleKeyDown = (e: React.KeyboardEvent, currentRole: Role) => {
    const currentIndex = loginRoles.indexOf(currentRole);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextRole = loginRoles[(currentIndex + 1) % loginRoles.length];
      setSelectedRole(nextRole);
      setEmailInput('');
      document.getElementById(`role-tab-${nextRole}`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevRole = loginRoles[(currentIndex - 1 + loginRoles.length) % loginRoles.length];
      setSelectedRole(prevRole);
      setEmailInput('');
      document.getElementById(`role-tab-${prevRole}`)?.focus();
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 flex flex-col font-sans selection:bg-red-600 selection:text-white ${
      isNightShift ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      
      {/* Top Navigation Bar */}
      <header className={`border-b sticky top-0 z-50 backdrop-blur-md transition-colors duration-300 ${
        isNightShift ? 'border-slate-800 bg-slate-900/90 text-white' : 'border-slate-200 bg-white/95 text-slate-900 shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Brand Logo & Wiesbaden Starting Location */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl overflow-hidden flex items-center justify-center border border-red-500 shadow-md shrink-0">
              <img 
                src={medigoLogoImg} 
                alt="MediGo Logo" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-xl font-black tracking-tight ${isNightShift ? 'text-white' : 'text-slate-900'}`}>
                  <span className="text-red-600">Medi</span>Go
                </span>
                <span className={`border text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                  isNightShift ? 'bg-red-950 text-red-300 border-red-800' : 'bg-red-100 text-red-700 border-red-200'
                }`}>
                  {t('location.hq')}
                </span>
              </div>
              <p className={`text-[11px] ${isNightShift ? 'text-slate-400' : 'text-slate-600'}`}>{t('brand.sub')}</p>
            </div>
          </div>

          {/* Nav Actions */}
          <div className="flex items-center space-x-2.5 text-xs">
            {/* Language Switcher */}
            <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-bold shadow-sm" role="group" aria-label={isDe ? 'Sprachauswahl' : 'Language Selection'}>
              <button
                type="button"
                onClick={() => { if (!isDe) toggleLanguage(); }}
                aria-pressed={isDe}
                lang="de"
                className={`px-2.5 py-1 rounded transition-colors min-h-[32px] ${
                  isDe
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Deutsch"
              >
                DE
              </button>
              <span className="text-slate-300 dark:text-slate-600 px-0.5 select-none" aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => { if (isDe) toggleLanguage(); }}
                aria-pressed={!isDe}
                lang="en"
                className={`px-2.5 py-1 rounded transition-colors min-h-[32px] ${
                  !isDe
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="English"
              >
                EN
              </button>
            </div>

            {onToggleNightShift && (
              <button
                onClick={onToggleNightShift}
                className={`hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all shadow-sm ${
                  isNightShift
                    ? 'bg-indigo-950 border-indigo-600 text-indigo-200 hover:bg-indigo-900'
                    : 'bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200'
                }`}
                title={isDe ? 'Tag- / Nachtmodus umschalten' : 'Toggle Day / Night Mode'}
              >
                {isNightShift ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-600" />}
                <span>{isNightShift ? (isDe ? '🌙 Nachtmodus' : '🌙 Dark Mode') : (isDe ? '☀️ Tagmodus' : '☀️ Clear Mode')}</span>
              </button>
            )}

            {onOpenMobileInstall && (
              <button
                onClick={onOpenMobileInstall}
                className={`hidden md:flex items-center space-x-1.5 border px-3 py-1.5 rounded-lg transition-all ${
                  isNightShift
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t('nav.get_app')}</span>
              </button>
            )}

            <button
              onClick={() => {
                if (onNavigate) {
                  onNavigate('/tracking');
                } else {
                  onLogin({ id: 'PATIENT-ANON', email: 'sendungsverfolgung@beispiel.de', name: isDe ? 'Sendungsverfolgung' : 'Specimen Tracking', role: 'PATIENT' }, 'PATIENT_TRACKING');
                }
              }}
              className={`flex items-center space-x-1.5 border px-3 py-1.5 rounded-lg transition-all font-bold ${
                isNightShift
                  ? 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
                  : 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-red-500" />
              <span>{isDe ? 'Patienten-Tracking' : 'Patient Tracking'}</span>
            </button>

            <button
              onClick={() => handleSelectRole('CLIENT_CLINIC')}
              className="bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-2 rounded-lg transition-all shadow-md flex items-center space-x-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t('nav.login')}</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Landmark for Accessibility */}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">

      {/* FIRST SECTION / HERO SECTION WITH DYNAMIC BACKGROUND IMAGE */}
      <section className="relative overflow-hidden min-h-[580px] py-12 px-4 sm:px-6 w-full flex-1 flex flex-col justify-center">
        
        {/* Full Section Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={isNightShift ? medigoHeroNightImg : medigoHeroDayImg} 
            alt={isNightShift ? "MediGo Night Delivery Fleet Hero" : "MediGo Day Delivery Fleet Hero"}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transform scale-100 transition-all duration-700 filter brightness-90"
          />
          {/* Backdrop Masking Gradient */}
          <div className={`absolute inset-0 transition-all duration-500 ${
            isNightShift 
              ? 'bg-gradient-to-r from-slate-950/92 via-slate-950/85 to-slate-900/65' 
              : 'bg-gradient-to-r from-slate-950/88 via-slate-950/78 to-slate-900/55'
          }`} />
        </div>

        {/* Hero Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Headline & Value Prop */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              
              <div className="inline-flex items-center space-x-2 bg-red-950/90 border border-red-800/90 px-3 py-1 rounded-full text-red-300 text-xs font-semibold backdrop-blur-sm shadow-md">
                <MapPin className="w-3.5 h-3.5 text-red-400" />
                <span>{t('landing.hq_badge')}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight drop-shadow-md">
                {t('landing.hero_title_1')} <span className="text-red-500">{t('landing.hero_title_highlight')}</span> {t('landing.hero_title_2')}
              </h1>

              <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-2xl font-medium drop-shadow-sm">
                {t('landing.hero_desc')}
              </p>

              {/* Wiesbaden HQ Strategic Expansion Card */}
              <div className="bg-slate-900/90 border border-slate-700/90 backdrop-blur-md p-3.5 rounded-2xl flex items-start space-x-3 text-xs text-slate-200 shadow-xl">
                <Compass className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center space-x-2">
                    <span>{t('location.hq_full')}</span>
                    <span className="text-xs bg-red-950 border border-red-800 text-red-300 font-mono px-2 py-0.5 rounded">65189 Wiesbaden</span>
                  </h4>
                  <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                    {t('landing.hq_detail')}
                  </p>
                </div>
              </div>

              {/* Quick Feature Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1 text-xs text-slate-100">
                <div className="bg-slate-900/80 border border-slate-700/80 backdrop-blur-md p-2.5 rounded-xl flex items-center space-x-2 shadow-lg">
                  <Thermometer className="w-4 h-4 text-red-400 shrink-0" />
                  <span className="font-medium">{isDe ? '2-8°C & 15-25°C Protokoll' : '2-8°C & 15-25°C Logs'}</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-700/80 backdrop-blur-md p-2.5 rounded-xl flex items-center space-x-2 shadow-lg">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-medium">{isDe ? 'ADR / UN 3373 (P650)' : 'ADR / UN 3373 (P650)'}</span>
                </div>
                <div className="bg-slate-900/80 border border-slate-700/80 backdrop-blur-md p-2.5 rounded-xl flex items-center space-x-2 shadow-lg">
                  <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="font-medium">{isDe ? 'Offline Keller-Sync' : 'Offline Basement Sync'}</span>
                </div>
              </div>

              {/* Fleet & Courier Showcase Banner */}
              <div className={`border rounded-2xl p-3.5 flex flex-col sm:flex-row items-center gap-4 shadow-2xl backdrop-blur-md overflow-hidden transition-all ${
                isNightShift 
                  ? 'bg-indigo-950/75 border-indigo-700/80 text-white' 
                  : 'bg-slate-900/85 border-slate-700/80 text-white'
              }`}>
                <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden border border-slate-600 shrink-0 relative group shadow-md">
                  <img 
                    src={isNightShift ? medigoNightImg : medigoHeroDayImg} 
                    alt={isNightShift ? "MediGo Bereitschafts-Fahrzeug" : "MediGo UN 3373 Kurierfahrzeug"} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute bottom-1 right-1 bg-slate-950/90 backdrop-blur text-red-400 font-bold text-xs px-2 py-0.5 rounded border border-slate-700 flex items-center space-x-1">
                    {isNightShift ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
                    <span>{isNightShift ? 'BEREITSCHAFT' : 'TAGDIENST'}</span>
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase border ${
                      isNightShift
                        ? 'bg-indigo-900 text-indigo-200 border-indigo-600'
                        : 'bg-red-950 text-red-300 border-red-800'
                    }`}>
                      {isNightShift ? t('landing.night_fleet_badge') : t('landing.day_fleet_badge')}
                    </span>
                    {onToggleNightShift && (
                      <button
                        onClick={onToggleNightShift}
                        className="text-xs text-slate-300 hover:text-white underline font-semibold"
                      >
                        {isNightShift ? t('landing.switch_to_day') : t('landing.switch_to_night')}
                      </button>
                    )}
                  </div>
                  <h4 className="font-bold text-white text-sm">
                    {isNightShift ? t('landing.night_fleet_title') : t('landing.day_fleet_title')}
                  </h4>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    {isNightShift ? t('landing.night_fleet_desc') : t('landing.day_fleet_desc')}
                  </p>
                </div>
              </div>

            </div>

            {/* Right Column: Secure Portal Login Form */}
            <div className="lg:col-span-5" id="login-form-card">
              <div className={`border rounded-2xl p-6 shadow-2xl space-y-5 relative backdrop-blur-md transition-colors duration-300 ${
                isNightShift 
                  ? 'bg-slate-900/90 border-slate-800 text-white' 
                  : 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
              }`}>
                
                <div className={`border-b pb-4 ${isNightShift ? 'border-slate-800' : 'border-slate-200'}`}>
                  <h2 className={`text-lg font-bold flex items-center space-x-2 ${isNightShift ? 'text-white' : 'text-slate-900'}`}>
                    <Lock className="w-4 h-4 text-red-600" />
                    <span>{t('login.title')}</span>
                  </h2>
                  <p className={`text-xs mt-0.5 ${isNightShift ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t('login.subtitle')}
                  </p>
                </div>

                {loginError && (
                  <div id="landing-login-error" role="alert" className="bg-red-950/80 border border-red-700 text-red-200 text-xs p-3 rounded-xl flex items-center space-x-2">
                    <span>{loginError}</span>
                  </div>
                )}

              {/* Role Selection Tabs */}
              <div 
                role="tablist" 
                aria-label={isDe ? 'Rolle für Anmeldung' : 'Role for login'} 
                className={`grid grid-cols-3 gap-1.5 p-1 rounded-xl border text-xs ${
                  isNightShift ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-300'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  id="role-tab-CLIENT_CLINIC"
                  aria-selected={selectedRole === 'CLIENT_CLINIC'}
                  aria-controls="role-form-panel"
                  tabIndex={selectedRole === 'CLIENT_CLINIC' ? 0 : -1}
                  onKeyDown={(e) => handleRoleKeyDown(e, 'CLIENT_CLINIC')}
                  onClick={() => {
                    setSelectedRole('CLIENT_CLINIC');
                    setEmailInput('');
                  }}
                  className={`py-2 px-1 rounded-lg font-bold transition-all flex flex-col items-center justify-center text-center space-y-1 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                    selectedRole === 'CLIENT_CLINIC'
                      ? 'bg-red-600 text-white shadow'
                      : isNightShift ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{t('login.role_clinic')}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  id="role-tab-DRIVER"
                  aria-selected={selectedRole === 'DRIVER'}
                  aria-controls="role-form-panel"
                  tabIndex={selectedRole === 'DRIVER' ? 0 : -1}
                  onKeyDown={(e) => handleRoleKeyDown(e, 'DRIVER')}
                  onClick={() => {
                    setSelectedRole('DRIVER');
                    setEmailInput('');
                  }}
                  className={`py-2 px-1 rounded-lg font-bold transition-all flex flex-col items-center justify-center text-center space-y-1 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                    selectedRole === 'DRIVER'
                      ? 'bg-red-600 text-white shadow'
                      : isNightShift ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>{t('login.role_driver')}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  id="role-tab-DISPATCHER"
                  aria-selected={selectedRole === 'DISPATCHER'}
                  aria-controls="role-form-panel"
                  tabIndex={selectedRole === 'DISPATCHER' ? 0 : -1}
                  onKeyDown={(e) => handleRoleKeyDown(e, 'DISPATCHER')}
                  onClick={() => {
                    setSelectedRole('DISPATCHER');
                    setEmailInput('');
                  }}
                  className={`py-2 px-1 rounded-lg font-bold transition-all flex flex-col items-center justify-center text-center space-y-1 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                    selectedRole === 'DISPATCHER'
                      ? 'bg-red-600 text-white shadow'
                      : isNightShift ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t('login.role_dispatcher')}</span>
                </button>
              </div>

              {/* Form Body */}
              <form 
                id="role-form-panel" 
                role="tabpanel" 
                aria-labelledby={`role-tab-${selectedRole}`} 
                onSubmit={handleFormLogin} 
                className="space-y-4 text-xs"
              >
                
                {selectedRole === 'CLIENT_CLINIC' && (
                  <>
                    <div>
                      <label htmlFor="landing-email-clinic" className={`block font-semibold mb-1 ${isNightShift ? 'text-slate-300' : 'text-slate-700'}`}>{t('login.clinic_email')}</label>
                      <input
                        id="landing-email-clinic"
                        type="email"
                        autoComplete="email"
                        aria-describedby={loginError ? "landing-login-error" : undefined}
                        required
                        placeholder={isDe ? "beispiel@praxis.de" : "clinic@example.org"}
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className={`w-full rounded-lg p-2.5 focus:outline-none focus:border-red-500 border min-h-[44px] ${
                          isNightShift ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    <div>
                      <label htmlFor="landing-password-clinic" className={`block font-semibold mb-1 ${isNightShift ? 'text-slate-300' : 'text-slate-700'}`}>{t('login.password')}</label>
                      <input
                        id="landing-password-clinic"
                        type="password"
                        autoComplete="current-password"
                        aria-describedby={loginError ? "landing-login-error" : undefined}
                        required
                        placeholder="••••••••••••"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className={`w-full rounded-lg p-2.5 focus:outline-none focus:border-red-500 border min-h-[44px] ${
                          isNightShift ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                    <div>
                      <label htmlFor="landing-contract-clinic" className={`block font-semibold mb-1 ${isNightShift ? 'text-slate-300' : 'text-slate-700'}`}>{t('login.contract_number')}</label>
                      <input
                        id="landing-contract-clinic"
                        type="text"
                        placeholder="CTR-DEMO-0000"
                        value={contractInput}
                        onChange={(e) => setContractInput(e.target.value)}
                        className={`w-full rounded-lg p-2.5 focus:outline-none focus:border-red-500 font-mono border min-h-[44px] ${
                          isNightShift ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                  </>
                )}

                {selectedRole === 'DRIVER' && (
                  <>
                    <div>
                      <label htmlFor="landing-email-driver" className="block text-slate-300 font-semibold mb-1">{t('login.dispatcher_email')}</label>
                      <input
                        id="landing-email-driver"
                        type="email"
                        autoComplete="email"
                        aria-describedby={loginError ? "landing-login-error" : undefined}
                        required
                        placeholder={isDe ? "kurier@beispiel.de" : "driver@example.org"}
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-red-500 font-mono min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="landing-password-driver" className="block text-slate-300 font-semibold mb-1">{t('login.password')}</label>
                      <input
                        id="landing-password-driver"
                        type="password"
                        autoComplete="current-password"
                        aria-describedby={loginError ? "landing-login-error" : undefined}
                        required
                        placeholder="••••••••••••"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-red-500 min-h-[44px]"
                      />
                    </div>
                  </>
                )}

                {selectedRole === 'DISPATCHER' && (
                  <>
                    <div>
                      <label htmlFor="landing-email-dispatcher" className="block text-slate-300 font-semibold mb-1">{t('login.dispatcher_email')}</label>
                      <input
                        id="landing-email-dispatcher"
                        type="email"
                        autoComplete="email"
                        aria-describedby={loginError ? "landing-login-error" : undefined}
                        required
                        placeholder={isDe ? "disposition@beispiel.de" : "dispatch@example.org"}
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-red-500 min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="landing-password-dispatcher" className="block text-slate-300 font-semibold mb-1">{t('login.password')}</label>
                      <input
                        id="landing-password-dispatcher"
                        type="password"
                        autoComplete="current-password"
                        aria-describedby={loginError ? "landing-login-error" : undefined}
                        required
                        placeholder="••••••••••••"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-red-500 min-h-[44px]"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-extrabold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center space-x-2 text-sm min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <span>{isLoggingIn ? (isDe ? 'Wird angemeldet...' : 'Signing In...') : t('login.submit_btn')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

              </form>

            </div>
          </div>

        </div>

      </div>
      </section>

      {/* SPECIALIZED SERVICES HIGHLIGHT SECTION */}
      <section className={`py-12 px-4 sm:px-6 transition-colors duration-300 ${
        isNightShift ? 'bg-slate-950 text-white' : 'bg-white text-slate-900 border-t'
      }`}>
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <div className="inline-flex items-center space-x-1.5 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">
              <span>{isDe ? 'Wiesbaden Hub & Deutschlandweite Logistik' : 'Wiesbaden Hub & National Logistics'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">{t('landing.services_title')}</h2>
            <p className="text-xs sm:text-sm text-slate-500">{t('landing.services_sub')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-3">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center font-bold text-lg">
                🧪
              </div>
              <h3 className="font-bold text-base">{t('service.stem_cells')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{t('service.stem_cells_desc')}</p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center font-bold text-lg">
                💊
              </div>
              <h3 className="font-bold text-base">{t('service.pharmacy_urgent')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{t('service.pharmacy_urgent_desc')}</p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 rounded-xl flex items-center justify-center font-bold text-lg">
                🩸
              </div>
              <h3 className="font-bold text-base">{t('service.un3373_blood')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{t('service.un3373_blood_desc')}</p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-3">
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center font-bold text-lg">
                🔬
              </div>
              <h3 className="font-bold text-base">{t('service.small_volume')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{t('service.small_volume_desc')}</p>
            </div>

          </div>
        </div>
      </section>

      {/* PORTAL OVERVIEW SECTION */}
      <section className={`py-12 px-4 sm:px-6 border-t border-b transition-colors duration-300 ${
        isNightShift 
          ? 'bg-slate-900 border-slate-800 text-white' 
          : 'bg-slate-50 border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto space-y-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className={`text-2xl font-bold ${isNightShift ? 'text-white' : 'text-slate-900'}`}>{t('roles.section_title')}</h2>
            <p className={`text-xs ${isNightShift ? 'text-slate-400' : 'text-slate-600'}`}>
              {t('roles.section_desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Role 1 Card */}
            <div className={`p-6 rounded-2xl space-y-4 border transition-all ${
              isNightShift 
                ? 'bg-slate-950 border-slate-800 hover:border-blue-500/50 text-slate-100' 
                : 'bg-white border-slate-200 hover:border-blue-400 text-slate-900 shadow-sm'
            }`}>
              <div className="w-12 h-12 bg-blue-950 text-blue-400 rounded-xl flex items-center justify-center border border-blue-800">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className={`text-lg font-bold ${isNightShift ? 'text-white' : 'text-slate-900'}`}>{t('roles.clinic_title')}</h3>
                <p className={`text-xs mt-1 ${isNightShift ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t('roles.clinic_desc')}
                </p>
              </div>
              <ul className={`text-xs space-y-2 border-t pt-3 ${isNightShift ? 'border-slate-900 text-slate-300' : 'border-slate-200 text-slate-700'}`}>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>{t('roles.clinic_f1')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>{t('roles.clinic_f2')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>{t('roles.clinic_f3')}</span>
                </li>
              </ul>
              <button
                onClick={() => handleSelectRole('CLIENT_CLINIC')}
                className={`w-full font-bold py-2 rounded-xl text-xs transition-all flex items-center justify-center space-x-1 border ${
                  isNightShift 
                    ? 'bg-slate-900 hover:bg-slate-800 text-blue-400 border-blue-900' 
                    : 'bg-slate-50 hover:bg-slate-100 text-blue-600 border-blue-300 shadow-sm'
                }`}
              >
                <span>{t('roles.clinic_btn')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Role 2 Card */}
            <div className={`p-6 rounded-2xl space-y-4 border transition-all ${
              isNightShift 
                ? 'bg-slate-950 border-slate-800 hover:border-emerald-500/50 text-slate-100' 
                : 'bg-white border-slate-200 hover:border-emerald-400 text-slate-900 shadow-sm'
            }`}>
              <div className="w-12 h-12 bg-emerald-950 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-800">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h3 className={`text-lg font-bold ${isNightShift ? 'text-white' : 'text-slate-900'}`}>{t('roles.driver_title')}</h3>
                <p className={`text-xs mt-1 ${isNightShift ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t('roles.driver_desc')}
                </p>
              </div>
              <ul className={`text-xs space-y-2 border-t pt-3 ${isNightShift ? 'border-slate-900 text-slate-300' : 'border-slate-200 text-slate-700'}`}>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{t('roles.driver_f1')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{t('roles.driver_f2')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{t('roles.driver_f3')}</span>
                </li>
              </ul>
              <button
                onClick={() => handleSelectRole('DRIVER')}
                className={`w-full font-bold py-2 rounded-xl text-xs transition-all flex items-center justify-center space-x-1 border ${
                  isNightShift 
                    ? 'bg-slate-900 hover:bg-slate-800 text-emerald-400 border-emerald-900' 
                    : 'bg-slate-50 hover:bg-slate-100 text-emerald-600 border-emerald-300 shadow-sm'
                }`}
              >
                <span>{t('roles.driver_btn')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Role 3 Card */}
            <div className={`p-6 rounded-2xl space-y-4 border transition-all ${
              isNightShift 
                ? 'bg-slate-950 border-slate-800 hover:border-red-500/50 text-slate-100' 
                : 'bg-white border-slate-200 hover:border-red-400 text-slate-900 shadow-sm'
            }`}>
              <div className="w-12 h-12 bg-red-950 text-red-400 rounded-xl flex items-center justify-center border border-red-800">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className={`text-lg font-bold ${isNightShift ? 'text-white' : 'text-slate-900'}`}>{t('roles.dispatch_title')}</h3>
                <p className={`text-xs mt-1 ${isNightShift ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t('roles.dispatch_desc')}
                </p>
              </div>
              <ul className={`text-xs space-y-2 border-t pt-3 ${isNightShift ? 'border-slate-900 text-slate-300' : 'border-slate-200 text-slate-700'}`}>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{t('roles.dispatch_f1')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{t('roles.dispatch_f2')}</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{t('roles.dispatch_f3')}</span>
                </li>
              </ul>
              <button
                onClick={() => handleSelectRole('DISPATCHER')}
                className={`w-full font-bold py-2 rounded-xl text-xs transition-all flex items-center justify-center space-x-1 border ${
                  isNightShift 
                    ? 'bg-slate-900 hover:bg-slate-800 text-red-400 border-red-900' 
                    : 'bg-slate-50 hover:bg-slate-100 text-red-600 border-red-300 shadow-sm'
                }`}
              >
                <span>{t('roles.dispatch_btn')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>
      </section>

      </main>

      {/* Legal Footer */}
      <LegalFooter onNavigate={onNavigate} isNightShift={isNightShift} />

    </div>
  );
};
