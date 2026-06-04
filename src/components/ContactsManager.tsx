import React, { useState, useMemo } from 'react';
import { 
  Users, 
  MapPin, 
  Phone, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Compass, 
  Check, 
  X, 
  Image, 
  Map, 
  UserPlus, 
  MessageSquare,
  Building,
  Sparkles
} from 'lucide-react';
import { Contact } from '../types';

interface ContactsManagerProps {
  lang: 'ar' | 'fr';
  contacts: Contact[];
  onSaveContact: (contact: Contact) => void;
  onDeleteContact: (id: string) => void;
}

const AVATAR_PRESETS = [
  { name: 'زبونة 1', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150' },
  { name: 'زبونة 2', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150' },
  { name: 'زبونة متميزة', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150' },
  { name: 'زبون 1', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150' },
  { name: 'زبون 2', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150' },
  { name: 'مورد مستحضرات', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=150' },
];

export default function ContactsManager({ 
  lang, 
  contacts, 
  onSaveContact, 
  onDeleteContact 
}: ContactsManagerProps) {
  const isAr = lang === 'ar';

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'customer' | 'supplier'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  // Form Fields State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<'customer' | 'supplier'>('customer');
  const [photoUrl, setPhotoUrl] = useState('');
  const [address, setAddress] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Selected contact for detail drawer / focus
  const [selectedContact, setSelectedContact] = useState<Contact | null>(
    contacts.length > 0 ? contacts[0] : null
  );

  // Filter contacts based on search and type
  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      const matchesSearch = 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        c.phone.includes(searchQuery) ||
        c.address.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = filterType === 'all' || c.type === filterType;
      
      return matchesSearch && matchesType;
    });
  }, [contacts, searchQuery, filterType]);

  // Open Form for Adding
  const handleOpenAdd = () => {
    setEditingContact(null);
    setName('');
    setPhone('');
    setType('customer');
    setPhotoUrl(AVATAR_PRESETS[0].url);
    setAddress('');
    setGoogleMapsUrl('');
    setNotes('');
    setGpsError(null);
    setShowForm(true);
  };

  // Open Form for Editing
  const handleOpenEdit = (contact: Contact, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingContact(contact);
    setName(contact.name);
    setPhone(contact.phone);
    setType(contact.type);
    setPhotoUrl(contact.photoUrl);
    setAddress(contact.address);
    setGoogleMapsUrl(contact.googleMapsUrl || '');
    setNotes(contact.notes || '');
    setGpsError(null);
    setShowForm(true);
  };

  // GPS Location Trigger
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGpsError(isAr ? 'المتصفح لا يدعم تحديد الموقع GPS' : 'GPS non supporté par le navigateur');
      return;
    }
    setGpsLoading(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const generatedUrl = `https://maps.google.com/?q=${latitude},${longitude}`;
        setGoogleMapsUrl(generatedUrl);
        if (!address) {
          setAddress(isAr ? `موقع محدد بالـ GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})` : `Position GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        }
        setGpsLoading(false);
      },
      (error) => {
        console.error('Error fetching GPS:', error);
        setGpsError(isAr ? 'تعذر الحصول على الموقع الجغرافي. تأكد من إعطاء الصلاحيات.' : 'Impossible d\'obtenir la position. Vérifiez les permissions.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Save Contact Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert(isAr ? 'يرجى إدخال الاسم ورقم الهاتف على الأقل!' : 'Veuillez saisir le nom et le téléphone !');
      return;
    }

    const contactData: Contact = {
      id: editingContact ? editingContact.id : `contact-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      type,
      photoUrl: photoUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
      address: address.trim(),
      googleMapsUrl: googleMapsUrl.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: editingContact ? editingContact.createdAt : new Date().toISOString()
    };

    onSaveContact(contactData);
    setSelectedContact(contactData);
    setShowForm(false);
  };

  // Delete Contact Handler
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      isAr 
        ? 'هل أنت متأكد من حذف هذا الشخص من قائمة الاتصالات؟' 
        : 'Êtes-vous sûr de vouloir supprimer ce contact ?'
    );
    if (confirmed) {
      onDeleteContact(id);
      if (selectedContact?.id === id) {
        setSelectedContact(contacts.filter(c => c.id !== id)[0] || null);
      }
    }
  };

  // Compute live embedded map preview based on googleMapsUrl or typed Address
  const mapEmbedUrl = useMemo(() => {
    let query = '';
    if (googleMapsUrl) {
      // Extract coordinates from query if custom URL is set, or just use URL
      query = googleMapsUrl;
    } else if (address) {
      query = address;
    }

    if (!query) {
      return '';
    }

    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  }, [googleMapsUrl, address]);

  return (
    <div className="space-y-6" id="contacts_manager_view">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-500" />
            {isAr ? 'إدارة الزبائن والموردين' : 'Gestion Clients & Fournisseurs'}
          </h2>
          <p className="text-xs text-slate-500">
            {isAr 
              ? 'دليل ذكي متكامل لتسجيل هواتف ومواقع زبائن الصالون والموردين عبر خرائط جوجل لتبسيط الاتصال والشحن.'
              : 'Répertoire intelligent pour gérer les numéros, adresses et coordonnées GPS Google Maps des clients.'}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white font-black px-4 py-2.5 rounded-xl text-xs transition duration-300 shadow-md flex items-center justify-center gap-1.5 self-start md:self-auto cursor-pointer"
          id="btn_add_contact"
        >
          <UserPlus className="w-4 h-4 shrink-0" />
          {isAr ? 'إضافة زبون / مورد جديد' : 'Ajouter Client/Fournisseur'}
        </button>
      </div>

      {/* Grid Layout: Columns directory map layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Directory with searching and filtering (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            
            {/* Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'ابحث بالاسم، الهاتف أو العنوان...' : 'Rechercher par nom, tél ou adresse...'}
                className="w-full text-xs pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-250 rounded-xl focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder-slate-400 font-bold text-right"
                style={{ direction: isAr ? 'rtl' : 'ltr' }}
              />
            </div>

            {/* Filter Chips */}
            <div className="flex gap-2 border-b border-slate-100 pb-3 overflow-x-auto">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  filterType === 'all' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isAr ? 'الكل 👥' : 'Tous 👥'}
              </button>
              <button
                onClick={() => setFilterType('customer')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  filterType === 'customer' 
                    ? 'bg-emerald-600 text-white shadow-sm' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isAr ? 'الزبائن (Clients) 🌸' : 'Clients 🌸'}
              </button>
              <button
                onClick={() => setFilterType('supplier')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  filterType === 'supplier' 
                    ? 'bg-slate-700 text-white shadow-sm' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isAr ? 'الموردين (Fournisseurs) 📦' : 'Fournisseurs 📦'}
              </button>
            </div>

            {/* Contacts Cards List */}
            <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
              {filteredContacts.length === 0 ? (
                <div className="text-center py-10 text-slate-400 space-y-1">
                  <Users className="w-8 h-8 mx-auto text-slate-300 stroke-1" />
                  <p className="text-xs font-bold">
                    {isAr ? 'لا يوجد مدخلات تطابق البحث' : 'Aucun contact trouvé'}
                  </p>
                </div>
              ) : (
                filteredContacts.map((contact) => {
                  const isSelected = selectedContact?.id === contact.id;
                  const isSupplier = contact.type === 'supplier';
                  return (
                     <div
                       key={contact.id}
                       onClick={() => setSelectedContact(contact)}
                       className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 text-right ${
                         isSelected 
                           ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/20' 
                           : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                       }`}
                     >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Profile Photo */}
                        <div className="relative shrink-0">
                          <img
                            src={contact.photoUrl}
                            alt={contact.name}
                            className="w-11 h-11 rounded-full object-cover border-2 border-slate-200"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150';
                            }}
                          />
                          <span className={`absolute -bottom-1 -right-1 text-[9px] px-1.5 rounded-full font-black text-white ${
                            isSupplier ? 'bg-slate-600' : 'bg-blue-600'
                          }`}>
                            {isSupplier ? (isAr ? 'مورد' : 'Four.') : (isAr ? 'زبون' : 'Cli.')}
                          </span>
                        </div>

                        {/* Text fields */}
                        <div className="min-w-0 text-right">
                          <h4 className="text-xs font-black text-slate-800 truncate">{contact.name}</h4>
                          <p className="text-[11px] text-slate-500 font-bold flex items-center gap-1 mt-0.5 justify-end">
                            <span className="font-mono">{contact.phone}</span>
                            <Phone className="w-2.5 h-2.5 text-slate-400" />
                          </p>
                          {contact.address && (
                            <p className="text-[10px] text-slate-400 truncate mt-0.5 flex items-center gap-1 justify-end">
                              <span className="truncate">{contact.address}</span>
                              <MapPin className="w-2.5 h-2.5 text-slate-300 shrink-0" />
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Item Actions */}
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={(e) => handleOpenEdit(contact, e)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                          title={isAr ? 'تعديل' : 'Modifier'}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(contact.id, e)}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition"
                          title={isAr ? 'حذف' : 'Supprimer'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Contact Detail Focus and Dynamic Interactive Map (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {selectedContact ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              
              {/* Profile Background Banner/Accent */}
              <div className={`h-24 bg-gradient-to-r relative ${
                selectedContact.type === 'supplier' 
                  ? 'from-slate-700 to-slate-650' 
                  : 'from-blue-700 to-blue-600'
              }`}>
                {/* Stats Pill on banner */}
                <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md text-white rounded-full px-3 py-1 text-[10px] font-black tracking-wider uppercase">
                  {isAr ? 'بيانات معتمدة' : 'Profil Certifié'}
                </div>
              </div>

              {/* Identity & Core Details section */}
              <div className="px-6 pb-6 relative -mt-12 flex-1 space-y-5">
                <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-4">
                  
                  {/* Photo & Name */}
                  <div className="flex flex-col md:flex-row items-center md:items-end gap-3 text-center md:text-right">
                    <img 
                      src={selectedContact.photoUrl} 
                      alt={selectedContact.name}
                      className="w-24 h-24 rounded-full object-cover border-4 border-white bg-slate-100 shadow-md shrink-0" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150';
                      }}
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 justify-center md:justify-start">
                        <h3 className="text-lg font-black text-slate-900">{selectedContact.name}</h3>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                          selectedContact.type === 'supplier'
                            ? 'bg-slate-100 text-slate-850 border border-slate-300'
                            : 'bg-blue-50 text-blue-800 border border-blue-200'
                        }`}>
                          {selectedContact.type === 'supplier' ? (isAr ? 'مورد مستحضرات' : 'Supplier') : (isAr ? 'زبون صالون' : 'Customer')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono flex items-center justify-center md:justify-start gap-1">
                        <span>{isAr ? 'تاريخ التسجيل:' : 'Inscrit le:'} {new Date(selectedContact.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  {/* Actions (WhatsApp & Call) */}
                  <div className="flex gap-2">
                    <a
                      href={`tel:${selectedContact.phone}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white border border-blue-500 font-black px-4 py-2 rounded-xl text-xs transition duration-300 flex items-center gap-1.5 shadow-sm"
                    >
                      <Phone className="w-3.5 h-3.5 text-white" />
                      {isAr ? 'اتصال بالهاتف' : 'Appeler'}
                    </a>
                    <a
                      href={`https://wa.me/${selectedContact.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-500 hover:bg-emerald-600 text-white font-black px-4 py-2 rounded-xl text-xs transition duration-300 flex items-center gap-1.5 shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      {isAr ? 'مراسلة واتساب' : 'WhatsApp'}
                    </a>
                  </div>

                </div>

                <hr className="border-slate-100" />

                {/* Info Blocks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right">
                  
                  {/* Phone */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-black block">
                      {isAr ? 'رقم الهاتف المباشر' : 'Numéro de téléphone'}
                    </span>
                    <p className="text-sm font-black font-mono text-slate-800 flex items-center justify-end gap-1.5">
                      <span>{selectedContact.phone}</span>
                      <Phone className="w-4 h-4 text-blue-500" />
                    </p>
                  </div>

                  {/* Address */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-black block">
                      {isAr ? 'العنوان وتفاصيل التوصيل' : 'Adresse de livraison'}
                    </span>
                    <p className="text-xs font-black text-slate-800 flex items-center justify-end gap-1.5 line-clamp-2">
                      <span>{selectedContact.address || (isAr ? 'لا يوجد عنوان مضاف' : 'Aucune adresse')}</span>
                      <MapPin className="w-4 h-4 text-emerald-600" />
                    </p>
                  </div>

                </div>

                {/* Notes box */}
                <div className="bg-blue-50/20 border border-blue-100 rounded-xl p-4 text-right">
                  <span className="text-[10px] text-blue-950 font-black tracking-wide block mb-1">
                    {isAr ? '✍️ ملاحظات البائع الخاصة بالعميل' : '✍️ Notes privées du vendeur'}
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {selectedContact.notes || (isAr ? 'لا توجد ملاحظات مخصصة.' : 'Pas de notes ajoutées.')}
                  </p>
                </div>

                {/* Location Section - LIVE GOOGLE MAPS IFRAME DETAILED VIEW */}
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {selectedContact.googleMapsUrl ? (
                      <a 
                        href={selectedContact.googleMapsUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-[10px] font-black text-white hover:underline bg-blue-600 hover:bg-blue-700 p-1 px-2.5 rounded-lg flex items-center gap-1 transition"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {isAr ? 'فتح في تطبيق خرائط جوجل' : 'Ouvrir sur Google Maps'}
                      </a>
                    ) : (
                      <span className="text-[10px] font-black text-slate-400 italic">
                        {isAr ? 'لم يحدد موقع بإحداثيات دقيقة' : 'Position GPS non spécifiée'}
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-black text-slate-700">
                        {isAr ? 'الموقع الجغرافي التفاعلي' : 'Localisation cartographique'}
                      </span>
                      <Map className="w-4 h-4 text-amber-500" />
                    </div>
                  </div>

                  {/* Dynamic Free Map Embed fallback based on coordinate / Address */}
                  {mapEmbedUrl ? (
                    <div className="rounded-2xl border-2 border-slate-100 overflow-hidden shadow-sm relative h-64 bg-slate-100">
                      <iframe
                        src={mapEmbedUrl}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen={false}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        title="Google Maps Location"
                      ></iframe>
                    </div>
                  ) : (
                    <div className="h-64 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col justify-center items-center p-6 text-center space-y-2 bg-slate-50/50">
                      <Compass className="w-9 h-9 text-slate-300 stroke-1 animate-spin" style={{ animationDuration: '8s' }} />
                      <p className="text-xs font-bold text-slate-400">
                        {isAr 
                          ? 'لا تتوفر إحداثيات خرائط جوجل دقيقة لهذا العميل.'
                          : 'Aucune coordonnée cartographique n\'est disponible.'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {isAr 
                          ? 'يمكنك إضافة الرابط الجغرافي أو تفعيل الـ GPS بالضغط على تعديل باليسار.'
                          : 'Appuyez sur Modifier pour lier sa position GPS exacte.'}
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center h-[540px] flex flex-col justify-center items-center space-y-3">
              <Users className="w-16 h-16 text-slate-200 stroke-1" />
              <h3 className="text-base font-black text-slate-900">
                {isAr ? 'لم يتم تحديد أي عميل أو مورد' : 'Aucun contact n\'est sélectionné'}
              </h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                {isAr 
                  ? 'اختر أحد الأشخاص من القائمة الجانبية باليمين لعرض تفاصيل هواتفهم ومواقع الشحن الخاصة بهم على خرائط جوجل.'
                  : 'Faites un choix à gauche pour afficher les coordonnées, numéros de téléphone et adresses.'}
              </p>
            </div>
          )}

        </div>

      </div>

      {/* FORM DIALOG: ADD/EDIT FOR CUSTOMERS & SUPPLIERS */}
      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/40 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg border-t-8 border-blue-600 shadow-2xl overflow-hidden font-sans text-right" style={{ direction: 'rtl' }}>
            
            {/* Form Header */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <button 
                type="button" 
                onClick={() => setShowForm(false)} 
                className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold cursor-pointer"
              >
                X
              </button>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-500" />
                {editingContact 
                  ? (isAr ? `تعديل بيانات: ${editingContact.name}` : `Modifier: ${editingContact.name}`)
                  : (isAr ? 'إضافة زبون أو مورد جديد' : 'Ajouter un nouveau contact')}
              </h3>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Type Picker */}
              <div className="grid grid-cols-2 gap-2 text-center">
                <button
                  type="button"
                  onClick={() => setType('customer')}
                  className={`py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${
                    type === 'customer' 
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  🌸 {isAr ? 'زبون صالون ومحل (Client)' : 'Client'}
                </button>
                <button
                  type="button"
                  onClick={() => setType('supplier')}
                  className={`py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${
                    type === 'supplier' 
                      ? 'bg-amber-50 border-amber-500 text-amber-800 shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  📦 {isAr ? 'مورد مستحضر (Supplier)' : 'Supplier'}
                </button>
              </div>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 block">
                    {isAr ? 'الاسم المفصل *' : 'Nom Complet *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={type === 'supplier' ? 'مثال: شركة لوريال للتوزيع' : 'مثال: سميرة بوعزة'}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-250 rounded-xl focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder-slate-400 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 block">
                    {isAr ? 'رقم الهاتف الفعال *' : 'Téléphone Actif *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+213 550 00 00 00"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-250 rounded-xl focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder-slate-400 font-bold font-mono text-left"
                  />
                </div>
              </div>

              {/* Address detail */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 block">
                  {isAr ? 'العنوان التفصيلي' : 'Adresse de Facturation/Livraison'}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={isAr ? 'مثال: شارع الأمير عبد القادر، بلدية الجزائر الوسطى' : 'Ex: Boulevard d\'Alger'}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-250 rounded-xl focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder-slate-400 font-bold"
                />
              </div>

              {/* Profile Picture Option & Preset Avatar Picker */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 block">
                  {isAr ? 'رابط صورة الملف الشخصي أو اختر رمز جاهز' : 'Photo de profil ou choisir un avatar'}
                </label>
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-250 rounded-xl focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder-slate-400 font-bold font-mono text-left"
                />
                
                {/* Visual presets */}
                <div className="grid grid-cols-6 gap-2">
                  {AVATAR_PRESETS.map((avatar, idx) => {
                    const isSelected = photoUrl === avatar.url;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPhotoUrl(avatar.url)}
                        className="relative rounded-lg overflow-hidden border-2 transition hover:scale-105 shrink-0 block cursor-pointer"
                        style={{ borderColor: isSelected ? '#2563eb' : '#e2e8f0' }}
                        title={avatar.name}
                      >
                        <img src={avatar.url} alt={avatar.name} className="w-full h-8 object-cover" />
                        {isSelected && (
                          <span className="absolute inset-0 bg-blue-600/40 flex items-center justify-center">
                            <Check className="w-4 h-4 text-white stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Google Maps Setup */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    disabled={gpsLoading}
                    className="bg-blue-600 hover:bg-blue-700 border border-blue-500 text-white font-black px-2.5 py-1.5 rounded-lg text-[10px] transition duration-300 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Compass className={`w-3.5 h-3.5 text-white ${gpsLoading ? 'animate-spin' : ''}`} />
                    {gpsLoading ? (isAr ? 'جاري الحصول..' : 'Obtention GPS..') : (isAr ? 'تحديد إحداثياتي الآن بالـ GPS' : 'GPS Actuel')}
                  </button>

                  <span className="text-[10px] font-black text-slate-700 flex items-center gap-1">
                    <span>{isAr ? 'رابط موقع خرائط جوجل (إحداثيات دقيقة)' : 'Lien Google Maps'}</span>
                    <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  </span>
                </div>

                <input
                  type="text"
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=latitude,longitude"
                  className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder-slate-400 font-bold font-mono text-left"
                />

                {gpsError && (
                  <p className="text-[9px] font-bold text-red-500 leading-tight text-right">{gpsError}</p>
                )}

                {/* Micro embedded live google map preview within the form */}
                {mapEmbedUrl && (
                  <div className="h-28 rounded-lg overflow-hidden border border-slate-250 bg-white">
                    <iframe
                      src={mapEmbedUrl}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen={false}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      title="Quick Form Location Match"
                    ></iframe>
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 block">
                  {isAr ? 'ملاحظات وبنود إضافية (مثل شروط الدفع، موعد الزيارة)' : 'Notes contractuelles ou infos de livraison'}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isAr ? 'أدخل أي ملاحظات هامة تخص العميل...' : 'Saisir les remarques...'}
                  rows={2}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-250 rounded-xl focus:ring-1 focus:ring-blue-600 focus:outline-none placeholder-slate-400 font-bold leading-relaxed resize-none"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-slate-150 hover:bg-slate-200 text-slate-600 font-black px-4 py-2.5 rounded-xl text-xs transition duration-200 cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Annuler'}
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-black px-5 py-2.5 rounded-xl text-xs transition duration-300 shadow-md flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  {isAr ? 'حفظ البيانات' : 'Enregistrer'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
