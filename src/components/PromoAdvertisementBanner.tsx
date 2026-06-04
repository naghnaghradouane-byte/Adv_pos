import React, { useState } from 'react';
import { Megaphone, Bell, Sparkles, AlertCircle, X, Volume2, Award, ArrowUpRight } from 'lucide-react';
import { StoreSettings } from '../types';

interface PromoAdvertisementBannerProps {
  settings: StoreSettings;
  lang: 'ar' | 'fr';
}

export default function PromoAdvertisementBanner({ settings, lang }: PromoAdvertisementBannerProps) {
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    // We can allow temporary dismissal per session, but we want it visible by default
    return sessionStorage.getItem('beauty_pos_ad_dismissed') === 'true';
  });

  if (!settings.adsEnabled || !settings.adsText || isDismissed) {
    return null;
  }

  const handleDismiss = () => {
    sessionStorage.setItem('beauty_pos_ad_dismissed', 'true');
    setIsDismissed(true);
  };

  // Determine styles map based on category of advertisement
  const typeConfigs = {
    promo: {
      bg: 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white shadow-md border-indigo-500/30',
      badgeAr: '🎉 عرض ترويجي ممتاز',
      badgeFr: '🔥 Offre Promo Belle',
      badgeBg: 'bg-white/20 text-white backdrop-blur-xs',
      icon: Sparkles,
      iconColor: 'text-amber-300 animate-pulse',
      borderColor: 'border-indigo-400/50'
    },
    info: {
      bg: 'bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white text-slate-900 border border-indigo-100 shadow-3xs',
      badgeAr: '💡 إرشاد وتوجيه إداري',
      badgeFr: 'ℹ️ Instruction Interne',
      badgeBg: 'bg-indigo-600 text-white',
      icon: Bell,
      iconColor: 'text-indigo-600 animate-bounce',
      borderColor: 'border-indigo-200'
    },
    alert: {
      bg: 'bg-gradient-to-r from-rose-50/95 via-rose-50/40 to-white text-rose-950 border border-rose-200 shadow-sm',
      badgeAr: '🚨 تنبيه محاسبة عاجل',
      badgeFr: '⚠️ Alerte Importante',
      badgeBg: 'bg-rose-600 text-white animate-pulse',
      icon: AlertCircle,
      iconColor: 'text-rose-600 animate-bounce',
      borderColor: 'border-rose-300'
    }
  };

  const currentType = settings.adsType || 'promo';
  const config = typeConfigs[currentType] || typeConfigs.promo;
  const IconComponent = config.icon;

  return (
    <div 
      className={`relative w-full overflow-hidden p-4 rounded-3xl border transition-all duration-300 hover:shadow-md ${config.bg}`}
      id="promo_ad_system_banner"
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Ad Main Info Area */}
        <div className="flex items-center gap-3 w-full md:w-auto" style={{ direction: 'rtl' }}>
          <div className="hidden sm:flex p-2 rounded-2xl bg-white/10 text-white shrink-0 shadow-3xs align-middle">
            <IconComponent className={`w-5 h-5 ${config.iconColor}`} />
          </div>
          
          <div className="space-y-1 text-right flex-1 select-none">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-[10px] font-black tracking-wider px-2.5 py-0.5 rounded-full ${config.badgeBg} uppercase`}>
                {lang === 'ar' ? config.badgeAr : config.badgeFr}
              </span>
              
              {currentType === 'promo' && (
                <span className="text-[9px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md font-bold animate-pulse">
                  {lang === 'ar' ? 'البث المباشر 🔴' : 'DIRECT 🔴'}
                </span>
              )}
            </div>

            {/* Marquee support for long text with rich readability */}
            <div className="text-xs md:text-sm font-bold leading-relaxed tracking-wide select-text mt-1 text-slate-800" style={{ color: currentType === 'promo' ? '#ffffff' : undefined }}>
              {settings.adsText}
            </div>
          </div>
        </div>

        {/* Action button inside promo block / Dismiss option */}
        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
          {currentType === 'promo' && (
            <div className="flex gap-1.5 items-center bg-white/20 hover:bg-white/30 text-white font-heavy text-[10.5px] px-3.5 py-1.5 rounded-xl border border-white/25 cursor-default select-none shadow-3xs">
              <Volume2 className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
              <span>{lang === 'ar' ? 'مفعل وموجه للبائعين' : 'Sponsoring actif'}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleDismiss}
            className={`p-1.5 rounded-xl transition duration-200 hover:bg-white/10 cursor-pointer ${
              currentType === 'promo' ? 'text-white/80 hover:text-white' : 'text-slate-400 hover:text-slate-600'
            }`}
            title={lang === 'ar' ? 'إخفاء الإعلان مؤقتاً' : 'Fermer l\'annonce'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
