import React from 'react';
import { Sparkles, ShoppingBag, Database, History, RefreshCw, Smartphone, Settings, Heart, LogOut, CheckCircle, AlertTriangle, Users, Shield, Compass, Laptop, HardDrive, Terminal, Scale, Landmark } from 'lucide-react';
import { TranslationKeys } from '../locales';
import { StoreSettings } from '../types';

interface NavigationProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: 'ar' | 'fr';
  setLang: (lang: 'ar' | 'fr') => void;
  t: TranslationKeys;
  storeName: string;
  ownerName: string;
  logoUrl: string;
  lowStockCount: number;
  pendingOrdersCount: number;
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  user: any;
  onLogin: () => void;
  onLogout: () => void;
  onSync: () => void;
  syncing: boolean;
  syncMessage: string;
  role: 'director' | 'subordinate';
  onChangeRole: (newRole: 'director' | 'subordinate') => void;
  onSystemLogout?: () => void;
  settings?: StoreSettings;
}

const IconMap = {
  ShoppingBag,
  Database,
  History,
  Smartphone,
  Users,
  Settings,
  Sparkles,
  Shield,
  Compass,
  Laptop,
  HardDrive,
  Terminal,
  Scale,
  Landmark
};

export default function Navigation({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  t,
  storeName,
  ownerName,
  logoUrl,
  lowStockCount,
  pendingOrdersCount,
  isOnline,
  setIsOnline,
  user,
  onLogin,
  onLogout,
  onSync,
  syncing,
  syncMessage,
  role,
  onChangeRole,
  onSystemLogout,
  settings,
}: NavigationProps) {
  const [passcode, setPasscode] = React.useState('');
  const [passcodeError, setPasscodeError] = React.useState(false);

  const handleRoleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.toLowerCase() === 'salt' || passcode === '1234') {
      onChangeRole('director');
      setPasscode('');
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
      setTimeout(() => setPasscodeError(false), 2000);
    }
  };

  const menuItems = [
    { 
      id: 'pos', 
      label: settings?.customPosTitle || t.pos, 
      icon: (settings?.customPosIcon && IconMap[settings.customPosIcon as keyof typeof IconMap]) || ShoppingBag, 
      badge: 0 
    },
    { 
      id: 'products', 
      label: settings?.customProductsTitle || t.products, 
      icon: (settings?.customProductsIcon && IconMap[settings.customProductsIcon as keyof typeof IconMap]) || Database, 
      badge: lowStockCount 
    },
    { 
      id: 'sales', 
      label: settings?.customSalesTitle || t.salesHistory, 
      icon: (settings?.customSalesIcon && IconMap[settings.customSalesIcon as keyof typeof IconMap]) || History, 
      badge: 0 
    },
    { 
      id: 'orders', 
      label: settings?.customOrdersTitle || t.remoteOrders, 
      icon: (settings?.customOrdersIcon && IconMap[settings.customOrdersIcon as keyof typeof IconMap]) || Smartphone, 
      badge: pendingOrdersCount 
    },
    { 
      id: 'contacts', 
      label: settings?.customContactsTitle || (lang === 'ar' ? 'الزبائن والموردين' : 'Clients & Fournisseurs'), 
      icon: (settings?.customContactsIcon && IconMap[settings.customContactsIcon as keyof typeof IconMap]) || Users, 
      badge: 0 
    },
    { 
      id: 'debts', 
      label: lang === 'ar' ? 'إدارة الديون والفواتير' : 'Dettes & Factures', 
      icon: Scale, 
      badge: 0 
    },
    { 
      id: 'settings', 
      label: settings?.customSettingsTitle || t.settings, 
      icon: (settings?.customSettingsIcon && IconMap[settings.customSettingsIcon as keyof typeof IconMap]) || Settings, 
      badge: 0 
    },
  ];

  // Dynamic header brand icon
  const HeaderLogoIconComp = (settings?.customAppLogoIcon && IconMap[settings.customAppLogoIcon as keyof typeof IconMap]) || Sparkles;

  return (
    <aside className="w-full lg:w-72 bg-gradient-to-b from-slate-900 to-slate-950 text-white flex flex-col justify-between border-r border-slate-800 shrink-0 shadow-xl" id="pos_sidebar">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800/80 flex flex-col items-center text-center">
          <div className="relative mb-3 group">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 opacity-75 blur group-hover:opacity-100 transition duration-1000"></div>
            <img
              src={logoUrl || "/src/assets/images/advanced_sales_logo_1780570377573.png"}
              alt="Logo"
              className="relative w-16 h-16 rounded-full object-cover border-2 border-blue-500 bg-slate-800 shadow-md"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/src/assets/images/advanced_sales_logo_1780570377573.png";
              }}
            />
            <span className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-slate-900 ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`}></span>
          </div>

          <h1 className="text-xl font-bold tracking-wide text-slate-100" id="store_title_label">
            {storeName}
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono flex items-center gap-1 justify-center">
            <Heart className="w-3 h-3 text-blue-400 fill-blue-400 inline" /> {ownerName}
          </p>

          <span className="text-[10px] uppercase tracking-wider text-slate-300 font-bold bg-slate-950/85 px-3 py-1 mt-2.5 rounded-full border border-slate-800 inline-flex items-center gap-1">
            <HeaderLogoIconComp className="w-3 h-3 text-blue-400" />
            {t.appName}
          </span>
        </div>

        {/* Sync Controls & Language */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-850 space-y-3">
          <div className="flex justify-between items-center gap-2">
            {/* Language Switcher */}
            <div className="flex gap-1 bg-slate-905 p-1 rounded-lg border border-slate-800" id="lang-switcher">
              <button
                onClick={() => setLang('ar')}
                className={`px-3 py-1 rounded text-xs transition duration-300 font-bold ${
                  lang === 'ar' ? 'bg-blue-600 text-white ring-1 ring-blue-500' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                العربية
              </button>
              <button
                onClick={() => setLang('fr')}
                className={`px-3 py-1 rounded text-xs transition duration-300 font-bold ${
                  lang === 'fr' ? 'bg-blue-600 text-white ring-1 ring-blue-500' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                FR
              </button>
            </div>

            {/* Online/Offline Button */}
            <button
              onClick={() => setIsOnline(!isOnline)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold tracking-wide uppercase transition duration-300 border ${
                isOnline
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-950/50 border-slate-500/40 text-slate-300'
              }`}
              title={isOnline ? t.onlineMode : t.offlineMode}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isOnline ? 'animate-spin' : ''}`} />
              {isOnline ? 'Cloud' : 'Offline'}
            </button>
          </div>

          {/* Connected Google Account & Sync Status */}
          {isOnline && (
            <div className="bg-slate-900/40 border border-slate-800/50 rounded-xl p-3 text-right text-xs space-y-2" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <img 
                      src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"} 
                      alt={user.displayName} 
                      className="w-7 h-7 rounded-full border border-blue-500"
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-bold text-blue-400 truncate text-[11px]">{user.displayName || 'Seller Account'}</p>
                      <p className="text-[9px] text-slate-400 truncate">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex gap-1.5 pt-1">
                    <button 
                      onClick={onSync}
                      disabled={syncing}
                      className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black py-1 px-2 rounded-md text-[10px] transition duration-200 flex items-center justify-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
                      {syncing ? 'جاري..' : t.simulateSync}
                    </button>
                    <button 
                      onClick={onLogout}
                      className="bg-slate-950 hover:bg-red-950 hover:border-red-800 text-slate-300 hover:text-red-200 p-1 rounded-md border border-slate-800 transition duration-200"
                      title="تسجيل خروج"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {syncMessage && (
                    <div className="text-[10px] text-slate-350 bg-slate-950/60 p-1.5 rounded border border-slate-800 leading-tight">
                      {syncMessage}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5 text-center py-1">
                  <p className="text-[10px] text-slate-300 leading-normal">
                    {lang === 'ar' 
                      ? 'يرجى تسجيل الدخول لتفعيل المزامنة السحابية' 
                      : 'Connectez-vous pour activer la synchronisation Cloud'}
                  </p>
                  <button 
                    onClick={onLogin}
                    className="w-full bg-slate-800 text-white hover:bg-slate-700 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-black shadow transition duration-300 flex items-center justify-center gap-1.5 border border-slate-700"
                  >
                    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.28 1.5-1.11 2.76-2.39 3.6v3h3.86c2.26-2.08 3.57-5.14 3.57-8.43z"/>
                      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.9-2.9l-3.86-3c-1.08.72-2.45 1.16-4.04 1.16-3.11 0-5.74-2.11-6.68-4.96H1.21v3.15C3.18 21.88 7.31 24 12 24z"/>
                      <path fill="#FBBC05" d="M5.32 14.3c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3V6.55H1.21C.44 8.08 0 9.92 0 12s.44 3.92 1.21 5.45l4.11-3.15z"/>
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.18 2.12 1.21 5.45l4.11 3.15c.94-2.85 3.57-4.96 6.68-4.96z"/>
                    </svg>
                    Google Sign-In
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dynamic Role / Authorization Status (Manager Switcher Widget) */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800/60 text-right text-xs space-y-2.5 select-none" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
              {lang === 'ar' ? 'مستوى الصلاحية:' : 'Permission :'}
            </span>
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${
              role === 'director' ? 'bg-amber-500/10 text-amber-400 border-amber-500/40 animate-pulse' : 'bg-slate-800 text-slate-300 border-slate-755'
            }`}>
              {role === 'director' ? (lang === 'ar' ? 'المدير العام' : 'Directeur') : (lang === 'ar' ? 'المساعد / الموظف' : 'Subordonné (Lecture)')}
            </span>
          </div>

          {role === 'director' ? (
            <div className="bg-amber-500/5 border border-amber-500/20 p-2 text-center rounded-xl space-y-1.5">
              <p className="text-[9px] text-amber-200 font-medium leading-normal">
                {lang === 'ar' ? '✓ صلاحية كاملة: تعديل المخزن وتعديل/إرجاع السلع للفواتير نشط.' : '✓ Édition complète déverrouillée.'}
              </p>
              <button
                onClick={() => onChangeRole('subordinate')}
                className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 py-1.5 px-2 rounded-lg text-[9px] font-bold transition flex items-center justify-center gap-1 cursor-pointer active:scale-95"
              >
                {lang === 'ar' ? 'تسجيل الخروج والعودة للموظف' : 'Quitter le mode Directeur'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleRoleAuth} className="space-y-1 w-full flex flex-col">
              <div className="flex gap-1">
                <input
                  type="password"
                  placeholder={lang === 'ar' ? 'رمز صلاحية المدير...' : 'Code...'}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setPasscodeError(false);
                  }}
                  className="flex-1 min-w-0 bg-slate-900 text-[10px] text-slate-100 placeholder-slate-500 px-2 py-1.5 rounded-lg border border-slate-800 font-mono focus:outline-none focus:border-blue-500/60"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-black py-1 px-2.5 rounded-lg text-[10px] transition active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
                >
                  {lang === 'ar' ? 'تسجيل الدخول' : 'Login'}
                </button>
              </div>
              {passcodeError && (
                <p className="text-[9px] text-red-400 font-bold animate-pulse text-right">
                  {lang === 'ar' ? 'رمز خاطئ!' : 'Code incorrect !'}
                </p>
              )}
              <p className="text-[9px] text-slate-500 text-right leading-tight mt-1">
                {lang === 'ar' ? 'أدخل الرمز salt أو 1234 للدخول كمدير' : 'Code directeur : salt ou 1234'}
              </p>
            </form>
          )}
        </div>

        {/* Tab Selection Navigation */}
        <nav className="p-4 space-y-1" id="main_navigation">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold shadow-lg shadow-blue-900/30 translate-x-1 border-l-4 border-blue-400'
                    : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                }`}
                id={`nav_tab_${item.id}`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent className={`w-5 h-5 ${isActive ? 'text-white' : 'text-blue-400'}`} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>

                {item.badge > 0 && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-slate-950 text-blue-400' : 'bg-blue-600 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        
        {/* System Locked Session Logout */}
        {onSystemLogout && (
          <div className="p-4 pt-1 border-t border-slate-900/50">
            <button
              onClick={onSystemLogout}
              className="w-full bg-slate-900 border border-red-500/35 hover:bg-slate-800 text-slate-200 hover:text-red-400 py-2.5 px-3 rounded-xl text-[10px] font-black transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-sm"
              id="sys_lock_logout_btn"
            >
              <LogOut className="w-3.5 h-3.5 text-red-500" />
              <span>{lang === 'ar' ? 'الخروج من النظام' : 'Se déconnecter'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer Support Info */}
      <div className="p-5 border-t border-slate-800/80 text-xs text-slate-450 text-center space-y-1">
        <p className="font-mono text-slate-300">{t.appName}</p>
        <p className="text-[10px] text-blue-500/80">{t.appSubtitle}</p>
      </div>
    </aside>
  );
}
