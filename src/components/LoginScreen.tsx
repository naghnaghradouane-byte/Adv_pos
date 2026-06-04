import React, { useState } from 'react';
import { ShieldCheck, Compass, Sparkles, KeyRound, Eye, EyeOff, CheckCircle } from 'lucide-react';

interface LoginScreenProps {
  lang: 'ar' | 'fr';
  setLang: (lang: 'ar' | 'fr') => void;
  onLoginSuccess: (role: 'director' | 'subordinate', username: string) => void;
  storeName: string;
}

export default function LoginScreen({
  lang,
  setLang,
  onLoginSuccess,
  storeName,
}: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<'director' | 'subordinate'>('subordinate');
  const [passcode, setPasscode] = useState('');
  const [userName, setUserName] = useState('');
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (selectedRole === 'director') {
      const code = passcode.trim().toLowerCase();
      if (code === 'salt' || code === '1234') {
        onLoginSuccess('director', userName.trim() || 'المدير RN');
      } else {
        setError(lang === 'ar' ? 'رمز مرور المدير غير صحيح!' : 'Code Directeur incorrect !');
      }
    } else {
      const code = passcode.trim().toLowerCase();
      if (code === '1111' || code === 'sales' || code === '') {
        onLoginSuccess('subordinate', userName.trim() || 'بائع معتمد');
      } else {
        setError(lang === 'ar' ? 'رمز مرور المساعد غير صحيح! (جرب 1111 أو اتركها فارغة)' : 'Code Salesperson incorrect ! (Essayez 1111 ou vide)');
      }
    }
  };

  return (
    <div
      className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 font-sans select-none"
      style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}
      id="login-shield-portal"
    >
      <div className="absolute top-4 right-4 flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
        <button
          onClick={() => setLang('ar')}
          className={`px-3 py-1.5 rounded-lg text-xs transition duration-300 font-bold cursor-pointer ${
            lang === 'ar' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          العربية
        </button>
        <button
          onClick={() => setLang('fr')}
          className={`px-3 py-1.5 rounded-lg text-xs transition duration-300 font-bold cursor-pointer ${
            lang === 'fr' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          FR
        </button>
      </div>

      <div className="bg-white rounded-3xl w-full max-w-md border border-slate-200/80 p-6 md:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Decorative ambient ring */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-100 rounded-full blur-xl opacity-80 pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-100 rounded-full blur-xl opacity-80 pointer-events-none"></div>

        <div className="text-center space-y-2 relative">
          <div className="mx-auto w-12 h-12 bg-purple-50 rounded-2xl border border-purple-100 flex items-center justify-center shadow-2xs relative">
            <ShieldCheck className="w-6 h-6 text-purple-700 animate-pulse animate-duration-1000" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <h2 className="text-xl font-black text-slate-850 tracking-tight leading-none pt-2">
            {lang === 'ar' ? 'بوابة تسجيل الدخول الآمنة' : 'Portail de Connexion Sécurisé'}
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            {storeName}
          </p>
        </div>

        {/* Form panel */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          
          {/* Identity/Role Selector Cards */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {lang === 'ar' ? 'اختر مستوى حسابك:' : 'Sélectionnez votre rôle :'}
            </span>
            <div className="grid grid-cols-2 gap-3">
              {/* Salesperson Option */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('subordinate');
                  setError('');
                }}
                className={`p-3.5 rounded-2xl border-2 text-right transition-all duration-300 flex flex-col justify-between gap-2 cursor-pointer relative overflow-hidden ${
                  selectedRole === 'subordinate'
                    ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-2xs ring-1 ring-blue-500'
                    : 'border-slate-150 bg-white hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <Compass className={`w-5 h-5 ${selectedRole === 'subordinate' ? 'text-blue-600' : 'text-slate-400'}`} />
                  {selectedRole === 'subordinate' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-extrabold block">
                    {lang === 'ar' ? 'مساعد / بائع مبيعات' : 'Salesperson'}
                  </h4>
                  <span className="text-[9px] text-slate-400 leading-tight block pt-0.5">
                    {lang === 'ar' ? 'صلاحية بيع فقط' : 'Privilèges de vente'}
                  </span>
                </div>
              </button>

              {/* Manager Option */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('director');
                  setError('');
                }}
                className={`p-3.5 rounded-2xl border-2 text-right transition-all duration-300 flex flex-col justify-between gap-2 cursor-pointer relative overflow-hidden ${
                  selectedRole === 'director'
                    ? 'border-purple-600 bg-purple-50/40 text-purple-900 shadow-2xs ring-1 ring-purple-500'
                    : 'border-slate-150 bg-white hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <Sparkles className={`w-5 h-5 ${selectedRole === 'director' ? 'text-purple-650' : 'text-slate-400'}`} />
                  {selectedRole === 'director' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-650 animate-pulse"></span>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-extrabold block">
                    {lang === 'ar' ? 'المدير العام (صاحب العمل)' : 'Directeur / Manager'}
                  </h4>
                  <span className="text-[9px] text-slate-400 leading-tight block pt-0.5">
                    {lang === 'ar' ? 'تحكم وصلاحية كاملة' : 'Accès administratif complet'}
                  </span>
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-3.5 pt-1">
            {/* Operator name input */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                {lang === 'ar' ? 'اسم مشغل الجلسة الحالي (اختياري):' : 'Nom d’utilisateur (Optionnel) :'}
              </label>
              <input
                type="text"
                placeholder={lang === 'ar' ? 'أدخل اسمك الكريم للتوقيع الفواتيري...' : 'Votre nom...'}
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 outline-none focus:border-blue-500/85 transition"
              />
            </div>

            {/* Passcode input */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  {lang === 'ar' ? 'أدخل رمز المرور السري:' : 'Code d’accès :'}
                </label>
              </div>
              
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setError('');
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 outline-none focus:border-blue-500/85 transition pl-10 pr-3"
                  required={selectedRole === 'director'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute left-3 top-2.5 text-slate-450 hover:text-slate-650"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p className="text-[10px] text-red-650 bg-red-100/50 border border-red-200/50 p-2.5 rounded-xl font-bold animate-pulse leading-snug">
              ⚠️ {error}
            </p>
          )}

          {/* Preset details for easy testing */}
          <div className="p-3 bg-slate-50 rounded-xl border space-y-1.5 text-[9.5px] text-slate-400 leading-normal">
            <span className="font-extrabold text-slate-500 block mb-0.5">💡 {lang === 'ar' ? 'إرشادات تسجيل الدخول للمصادقة السريعة:' : 'Identifiants de test :'}</span>
            <div className="flex justify-between font-mono">
              <span>{lang === 'ar' ? 'حساب المدير:' : 'Compte Directeur :'}</span>
              <strong className="text-purple-950">1234 أو salt</strong>
            </div>
            <div className="flex justify-between font-mono">
              <span>{lang === 'ar' ? 'حساب بائع التجزئة:' : 'Compte Vendeur :'}</span>
              <strong className="text-blue-900">1111 أو sales (أو اتركه فارغاً)</strong>
            </div>
          </div>

          <button
            type="submit"
            className={`w-full text-white py-3 rounded-xl font-extrabold text-xs transition duration-200 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
              selectedRole === 'director'
                ? 'bg-purple-900 hover:bg-purple-855'
                : 'bg-blue-650 hover:bg-blue-600'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تأكيد ودخول لوحة التحكم' : 'Confirmer et se connecter'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
