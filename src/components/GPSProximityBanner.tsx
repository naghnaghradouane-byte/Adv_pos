import React, { useState, useEffect } from 'react';
import { MapPin, BellRing, Compass, Navigation, Landmark, AlertCircle, Sparkles, Locate } from 'lucide-react';
import { Contact } from '../types';

interface GPSProximityBannerProps {
  contacts: Contact[];
  lang: 'ar' | 'fr';
}

interface CloseContact {
  contact: Contact;
  distance: number; // in km
}

export default function GPSProximityBanner({ contacts, lang }: GPSProximityBannerProps) {
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [trackingActive, setTrackingActive] = useState(false);
  const [alerts, setAlerts] = useState<CloseContact[]>([]);
  const [simulatedName, setSimulatedName] = useState<string | null>(null);

  // Haversine formula to calculate distance in km between two sets of coordinates
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // returns distance in km
  };

  // Helper parser for contact's googleMapsUrl
  const parseCoords = (url?: string) => {
    if (!url) return null;
    const regex = /q=([-+]?\d*\.?\d+),([-+]?\d*\.?\d+)/;
    const match = url.match(regex);
    if (match) {
      return { lat: parseFloat(match[1]), lng: parseFloat(match[2]) };
    }
    const regexFallback = /([-+]?\d*\.?\d+)\s*,\s*([-+]?\d*\.?\d+)/;
    const matchFallback = url.match(regexFallback);
    if (matchFallback) {
      return { lat: parseFloat(matchFallback[1]), lng: parseFloat(matchFallback[2]) };
    }
    return null;
  };

  // Check proximity whenever coords or contacts update
  useEffect(() => {
    if (!userCoords) {
      setAlerts([]);
      return;
    }

    const nearby: CloseContact[] = [];
    contacts.forEach((contact) => {
      const coords = parseCoords(contact.googleMapsUrl);
      if (coords) {
        const d = calculateDistance(userCoords.lat, userCoords.lng, coords.lat, coords.lng);
        // Alert if within 4.0 km (custom threshold)
        if (d <= 4.0) {
          nearby.push({ contact, distance: d });
        }
      }
    });

    // Sort by nearest
    nearby.sort((a, b) => a.distance - b.distance);
    setAlerts(nearby);

    // Audio beep on detection of new close proximity
    if (nearby.length > 0) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
      } catch (e) {}
    }
  }, [userCoords, contacts]);

  // Request real browser GPS coordinates
  const triggerRealGps = () => {
    if (!navigator.geolocation) {
      alert(lang === 'ar' ? 'المتصفح لا يدعم تحديد الموقع الجغرافي GPS' : 'Le navigateur ne supporte pas la géolocalisation.');
      return;
    }
    setGpsLoading(true);
    setSimulatedName(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setTrackingActive(true);
        setGpsLoading(false);
      },
      (error) => {
        console.error('Error fetching GPS:', error);
        alert(
          lang === 'ar'
            ? 'فشل الحصول على موقع GPS الحقيقي. يمكنك استخدام أزرار المحاكاة السريعة بالأسفل بدلاً من ذلك لتجربة الميزة فورياً!'
            : 'Impossible d\'obtenir la position GPS réelle. Utilisez la simulation ci-dessous pour tester immédiatement !'
        );
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Simulate proximity coordinates to quickly test and show the functionality without physical movement
  const triggerSimulation = (contact: Contact) => {
    const coords = parseCoords(contact.googleMapsUrl);
    if (!coords) return;

    // Simulate being slightly offset by 150 meters from the contact (e.g. 0.001 degrees)
    setUserCoords({
      lat: coords.lat + 0.0008,
      lng: coords.lng - 0.0005
    });
    setSimulatedName(contact.name);
    setTrackingActive(true);
  };

  const clearLocation = () => {
    setUserCoords(null);
    setTrackingActive(false);
    setSimulatedName(null);
    setAlerts([]);
  };

  const isAr = lang === 'ar';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3" id="gps_proximity_tracker_widget">
      <div className="flex justify-between items-center border-b pb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg animate-bounce">
            <Compass className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              {isAr ? 'منظومة تحديد المسافة والقرب الجغرافي (GPS)' : 'Proximité Clients & Fournisseurs (GPS)'}
            </h3>
            <p className="text-[10px] text-slate-400">
              {isAr ? 'رصد الزبائن والموردين في الوقت الفعلي عند الاقتراب من موقعهم' : 'Vibe GPS de proximité en temps réel'}
            </p>
          </div>
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {trackingActive ? (
            <button
              onClick={clearLocation}
              className="bg-red-50 hover:bg-red-100 text-red-700 font-bold px-3 py-1.5 rounded-lg text-xs transition active:scale-95 cursor-pointer"
            >
              {isAr ? 'تعطيل التتبع' : 'Désactiver'}
            </button>
          ) : (
            <button
              onClick={triggerRealGps}
              disabled={gpsLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition active:scale-95 flex items-center gap-1 cursor-pointer"
            >
              <Locate className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
              {gpsLoading ? (isAr ? 'جاري..' : 'Actif..') : (isAr ? 'تحديث موقع GPS الجاري' : 'Ma Position GPS')}
            </button>
          )}
        </div>
      </div>

      {/* User Coords status bar */}
      {trackingActive && userCoords && (
        <div className="bg-slate-50/80 rounded-xl p-2 px-3 border border-slate-100 text-[10px] text-slate-500 font-mono flex justify-between items-center">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            {isAr ? 'الموقع النشط:' : 'Position active :'} ({userCoords.lat.toFixed(5)}, {userCoords.lng.toFixed(5)})
          </span>
          {simulatedName && (
            <span className="bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded text-[9px] select-none">
              {isAr ? `محاكاة بالقرب من: ${simulatedName}` : `Simulé près de: ${simulatedName}`}
            </span>
          )}
        </div>
      )}

      {/* Proximity Alerts container */}
      {alerts.length > 0 ? (
        <div className="space-y-2" id="gps_proximity_alerts_list">
          {alerts.map(({ contact, distance }) => (
            <div
              key={contact.id}
              className="p-3 bg-gradient-to-r from-blue-50/70 via-indigo-50/20 to-white border border-blue-200 rounded-xl shadow-xs flex items-center justify-between gap-3 animate-pulse"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping"></span>
                  <p className="text-xs font-black text-slate-900">
                    {isAr ? '📍 تنبيه اقتراب جغرافي شديد' : 'Alert Proximité !'}
                  </p>
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">
                    {distance < 1.0 ? `${(distance * 1000).toFixed(0)} متر` : `${distance.toFixed(1)} كم`}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-800">
                  {isAr ? 'أنت على مقربة من العميل/المورد:' : 'Près de :'}{' '}
                  <span className="text-blue-700 underline font-black">{contact.name}</span>
                </p>
                <p className="text-[10px] text-slate-500">
                  📞 {contact.phone} • {contact.address}
                </p>
                {contact.notes && (
                  <p className="text-[9px] text-slate-400 italic">
                    💡 {contact.notes.slice(0, 60)}...
                  </p>
                )}
              </div>

              {contact.googleMapsUrl && (
                <a
                  href={contact.googleMapsUrl}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  rel="noreferrer"
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-2 shrink-0 shadow transition active:scale-95"
                >
                  <Navigation className="w-4 h-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      ) : trackingActive ? (
        <div className="py-4 text-center text-slate-400 bg-slate-50/50 rounded-xl text-xs">
          <AlertCircle className="w-4 h-4 mx-auto text-slate-300 mb-1" />
          {isAr
            ? 'لا يوجد أي زبائن أو موردين ضمن نطاق 4 كم من موقعك الحالي.'
            : 'Aucun contact dans la zone des 4 km.'}
        </div>
      ) : null}

      {/* Simulator Quick Testing row */}
      <div className="bg-slate-50 rounded-xl p-3 border space-y-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-blue-500" />
          {isAr ? 'محاكاة اختبار الميزة الجغرافية السريعة (بدون مغادرة الحاسوب):' : 'Boutons de simulation rapide (sans bouger) :'}
        </span>
        <div className="flex gap-1.5 flex-wrap">
          {contacts.filter(c => parseCoords(c.googleMapsUrl)).map((contact) => (
            <button
              key={contact.id}
              onClick={() => triggerSimulation(contact)}
              className="text-[10px] bg-white hover:bg-blue-100 border text-slate-700 border-slate-200 font-bold px-2.5 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
            >
              📍 {isAr ? 'تظاهر بالتواجد عند' : 'Simuler près de'} {contact.name.split(' ')[0]}
            </button>
          ))}
          {contacts.filter(c => parseCoords(c.googleMapsUrl)).length === 0 && (
            <p className="text-[10px] text-amber-600">
              {isAr ? '⚠️ يرجى إضافة رابط Google Maps بالـ GPS لجهات الاتصال لتفعيل محاكاتها.' : '⚠️ Ajoutez Google Maps Link GPS pour tester.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
