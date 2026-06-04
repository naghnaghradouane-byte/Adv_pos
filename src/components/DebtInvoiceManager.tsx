import React, { useState } from 'react';
import { 
  Users, 
  FileText, 
  Plus, 
  Trash2, 
  Calendar, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  AlertCircle, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  TrendingUp as Coins,
  Scale, 
  DollarSign, 
  FileSpreadsheet,
  CheckCircle,
  Eye,
  Info
} from 'lucide-react';
import { Contact, DebtTransaction, SupplierInvoice, Sale } from '../types';

interface DebtInvoiceManagerProps {
  lang: 'ar' | 'fr';
  contacts: Contact[];
  sales: Sale[];
  debtTransactions: DebtTransaction[];
  supplierInvoices: SupplierInvoice[];
  onSaveDebtTransaction: (tx: DebtTransaction) => void;
  onDeleteDebtTransaction: (id: string) => void;
  onSaveSupplierInvoice: (invoice: SupplierInvoice) => void;
  onDeleteSupplierInvoice: (id: string) => void;
  onUpdateSaleStatus?: (updatedSales: Sale[]) => void; // Optional handler to flip sales payment methods
}

export default function DebtInvoiceManager({
  lang,
  contacts,
  sales,
  debtTransactions,
  supplierInvoices,
  onSaveDebtTransaction,
  onDeleteDebtTransaction,
  onSaveSupplierInvoice,
  onDeleteSupplierInvoice,
  onUpdateSaleStatus
}: DebtInvoiceManagerProps) {
  const [activeTab, setActiveTab] = useState<'customers' | 'suppliers' | 'transactions'>('customers');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals / Form expansion states
  const [showCustTxForm, setShowCustTxForm] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [custTxType, setCustTxType] = useState<'borrow' | 'pay'>('borrow');
  const [custTxAmount, setCustTxAmount] = useState('');
  const [custTxNotes, setCustTxNotes] = useState('');

  // Supplier Invoices Form
  const [showSupInvForm, setShowSupInvForm] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Contact | null>(null);
  const [supInvId, setSupInvId] = useState('');
  const [supInvDesc, setSupInvDesc] = useState('');
  const [supInvTotal, setSupInvTotal] = useState('');
  const [supInvPaid, setSupInvPaid] = useState('');
  const [supInvNotes, setSupInvNotes] = useState('');

  // Repayment of Supplier Invoice State
  const [showSupRepayForm, setShowSupRepayForm] = useState(false);
  const [selectedInvoiceForRepay, setSelectedInvoiceForRepay] = useState<SupplierInvoice | null>(null);
  const [repayAmount, setRepayAmount] = useState('');

  // Calculated stats
  const totalCustomerDebt = contacts
    .filter(c => c.type === 'customer')
    .reduce((sum, current) => {
      // Calculate debt for this customer
      const customerTxs = debtTransactions.filter(t => t.contactId === current.id);
      const creditSales = sales.filter(s => s.customerName === current.name && s.paymentMethod === 'credit' && !s.isRefunded);
      
      const salesDebtSum = creditSales.reduce((acc, s) => acc + s.finalTotal, 0);
      const customBorrowSum = customerTxs.filter(t => t.type === 'borrow').reduce((acc, t) => acc + t.amount, 0);
      const repaymentSum = customerTxs.filter(t => t.type === 'pay').reduce((acc, t) => acc + t.amount, 0);
      
      const balance = (salesDebtSum + customBorrowSum) - repaymentSum;
      return sum + Math.max(0, balance);
    }, 0);

  const totalSupplierDebt = contacts
    .filter(c => c.type === 'supplier')
    .reduce((sum, current) => {
      // Direct supplier debt transactions
      const supplierTxs = debtTransactions.filter(t => t.contactId === current.id);
      const invoices = supplierInvoices.filter(i => i.supplierId === current.id);
      
      const invoiceDebtSum = invoices.reduce((acc, i) => acc + (i.totalAmount - i.paidAmount), 0);
      const customBorrowSum = supplierTxs.filter(t => t.type === 'borrow').reduce((acc, t) => acc + t.amount, 0);
      const repaymentSum = supplierTxs.filter(t => t.type === 'pay').reduce((acc, t) => acc + t.amount, 0);
      
      const balance = (invoiceDebtSum + customBorrowSum) - repaymentSum;
      return sum + Math.max(0, balance);
    }, 0);

  const unpaidSalesInvoicesCount = sales.filter(s => s.paymentMethod === 'credit' && !s.isRefunded).length;

  // Handle saving customer debt transaction
  const handleAddCustomerTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact || !custTxAmount || isNaN(parseFloat(custTxAmount))) return;

    const amountNum = Math.abs(parseFloat(custTxAmount));
    const newTx: DebtTransaction = {
      id: 'tx-' + Math.random().toString(36).substr(2, 9),
      contactId: selectedContact.id,
      contactName: selectedContact.name,
      contactType: 'customer',
      type: custTxType,
      amount: amountNum,
      date: new Date().toISOString(),
      notes: custTxNotes.trim() || undefined
    };

    onSaveDebtTransaction(newTx);
    
    // Clear state
    setCustTxAmount('');
    setCustTxNotes('');
    setShowCustTxForm(false);
    setSelectedContact(null);
  };

  // Handle adding supplier invoice
  const handleAddSupplierInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier || !supInvId || !supInvTotal || isNaN(parseFloat(supInvTotal))) return;

    const total = Math.abs(parseFloat(supInvTotal));
    const paid = parseFloat(supInvPaid) || 0;
    const debt = Math.max(0, total - paid);

    const newInvoice: SupplierInvoice = {
      id: supInvId.trim(),
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.name,
      date: new Date().toISOString(),
      itemsDescription: supInvDesc.trim() || (lang === 'ar' ? 'توريد مستحضرات تجميل' : 'Achat de cosmétiques'),
      totalAmount: total,
      paidAmount: paid,
      debtAmount: debt,
      status: paid >= total ? 'paid' : paid > 0 ? 'partial' : 'unpaid',
      notes: supInvNotes.trim() || undefined
    };

    onSaveSupplierInvoice(newInvoice);

    // Clear state
    setSupInvId('');
    setSupInvDesc('');
    setSupInvTotal('');
    setSupInvPaid('');
    setSupInvNotes('');
    setShowSupInvForm(false);
    setSelectedSupplier(null);
  };

  // Repay parts of a supplier invoice
  const handleSupplierInvoiceRepayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForRepay || !repayAmount || isNaN(parseFloat(repayAmount))) return;

    const payAmountNum = Math.abs(parseFloat(repayAmount));
    const newPaid = Math.min(selectedInvoiceForRepay.totalAmount, selectedInvoiceForRepay.paidAmount + payAmountNum);
    const newDebt = Math.max(0, selectedInvoiceForRepay.totalAmount - newPaid);

    const updatedInvoice: SupplierInvoice = {
      ...selectedInvoiceForRepay,
      paidAmount: newPaid,
      debtAmount: newDebt,
      status: newPaid >= selectedInvoiceForRepay.totalAmount ? 'paid' : newPaid > 0 ? 'partial' : 'unpaid'
    };

    // Keep an audit trail inside debt transactions
    const auditTx: DebtTransaction = {
      id: 'tx-audit-' + Math.random().toString(36).substr(2, 9),
      contactId: selectedInvoiceForRepay.supplierId,
      contactName: selectedInvoiceForRepay.supplierName,
      contactType: 'supplier',
      type: 'pay',
      amount: payAmountNum,
      date: new Date().toISOString(),
      invoiceId: selectedInvoiceForRepay.id,
      notes: lang === 'ar' ? `تسديد للفاتورة رقم ${selectedInvoiceForRepay.id}` : `Paiement pour facture ${selectedInvoiceForRepay.id}`
    };

    onSaveSupplierInvoice(updatedInvoice);
    onSaveDebtTransaction(auditTx);

    setRepayAmount('');
    setSelectedInvoiceForRepay(null);
    setShowSupRepayForm(false);
  };

  // Dynamic Debt calculation per contact
  const getContactDebtDetails = (contact: Contact) => {
    const txs = debtTransactions.filter(t => t.contactId === contact.id);
    
    let salesDebtSum = 0;
    let creditSalesList: Sale[] = [];

    if (contact.type === 'customer') {
      creditSalesList = sales.filter(s => s.customerName === contact.name && s.paymentMethod === 'credit' && !s.isRefunded);
      salesDebtSum = creditSalesList.reduce((acc, s) => acc + s.finalTotal, 0);
    } else {
      const supInvoices = supplierInvoices.filter(i => i.supplierId === contact.id);
      salesDebtSum = supInvoices.reduce((acc, i) => acc + (i.totalAmount - i.paidAmount), 0);
    }

    const customBorrowSum = txs.filter(t => t.type === 'borrow').reduce((acc, t) => acc + t.amount, 0);
    const repaymentSum = txs.filter(t => t.type === 'pay').reduce((acc, t) => acc + t.amount, 0);
    
    const balance = (salesDebtSum + customBorrowSum) - repaymentSum;

    return {
      balance,
      transactionsCount: txs.length + creditSalesList.length,
      txsList: txs,
      creditSalesList
    };
  };

  // CSS structure support of directionality
  const isAr = lang === 'ar';

  return (
    <div className="space-y-6" id="debts_invoice_container" style={{ direction: isAr ? 'rtl' : 'ltr' }}>
      
      {/* 1. Header with branding & details */}
      <div className="bg-white p-6 rounded-3xl border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-black text-purple-950 font-sans flex items-center gap-2">
            <Scale className="w-5 h-5 text-purple-600" />
            <span>{isAr ? 'إدارة الديون والتزامات الفواتير' : 'Suivi des Dettes & Factures'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isAr 
              ? 'تتبع شامل للديون والذمم المالية لزبائن المحل والموردين والمدفوعات الآجلة (Credit)'
              : 'Registre complet des créances clients, factures fournisseurs d\'achat, et encaissements.'}
          </p>
        </div>

        <div className="flex gap-2">
          {activeTab === 'suppliers' && (
            <button
              onClick={() => {
                const sups = contacts.filter(c => c.type === 'supplier');
                if (sups.length > 0) {
                  setSelectedSupplier(sups[0]);
                  setShowSupInvForm(true);
                } else {
                  alert(isAr ? 'يرجى تسجيل مورد أولاً في صفحة دليل العلاقات لمتابعة العمليات!' : 'Veuillez enregistrer un fournisseur d\'abord !');
                }
              }}
              className="bg-purple-900 hover:bg-purple-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'فاتورة شراء جديدة' : 'Facture Achat'}</span>
            </button>
          )}

          <button
            onClick={() => {
              // Export debts report to JSON/CSV data helper
              const csvContent = "data:text/csv;charset=utf-8," 
                + (isAr ? "الاسم,النوع,رقم الهاتف,مجموع الديون المتراكمة\n" : "Nom,Type,Telephone,Dette Totale\n")
                + contacts.map(c => {
                    const info = getContactDebtDetails(c);
                    return `"${c.name}","${c.type === 'customer' ? (isAr ? 'زبون' : 'Client') : (isAr ? 'مورد' : 'Fournisseur')}","${c.phone}",${info.balance}`;
                  }).join("\n");
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", `all_debts_report_${new Date().toISOString().slice(0, 10)}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{isAr ? 'تصدير كشف الديون CSV' : 'Exporter CSV'}</span>
          </button>
        </div>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Receivables Customer Debts */}
        <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-650/5 border border-emerald-500/20 p-5 rounded-3xl flex items-center justify-between shadow-xs">
          <div className="space-y-1 text-right">
            <span className="text-[10px] text-emerald-800 font-black uppercase tracking-wider block">
              {isAr ? 'إجمالي مستحقات الديون (من الزبائن)' : 'Total Créances (À recouvrer)'}
            </span>
            <span className="text-2xl font-black text-emerald-800 font-mono block">
              {totalCustomerDebt.toLocaleString()} <span className="text-xs">{isAr ? 'ج.م' : 'DA'}</span>
            </span>
          </div>
          <div className="bg-emerald-500/20 p-3.5 rounded-2xl">
            <ArrowUpRight className="w-6 h-6 text-emerald-700" />
          </div>
        </div>

        {/* Total Payables Supplier Debts */}
        <div className="bg-gradient-to-br from-purple-500/10 to-purple-650/5 border border-purple-500/20 p-5 rounded-3xl flex items-center justify-between shadow-xs">
          <div className="space-y-1 text-right">
            <span className="text-[10px] text-purple-800 font-black uppercase tracking-wider block">
              {isAr ? 'إجمالي ديون الموردين (واجبة الدفع)' : 'Dettes Fournisseurs (À régler)'}
            </span>
            <span className="text-2xl font-black text-purple-800 font-mono block">
              {totalSupplierDebt.toLocaleString()} <span className="text-xs">{isAr ? 'ج.م' : 'DA'}</span>
            </span>
          </div>
          <div className="bg-purple-500/20 p-3.5 rounded-2xl">
            <ArrowDownLeft className="w-6 h-6 text-purple-700" />
          </div>
        </div>

        {/* Unpaid Invoices count */}
        <div className="bg-gradient-to-br from-amber-500/10 to-amber-650/5 border border-amber-500/20 p-5 rounded-3xl flex items-center justify-between shadow-xs">
          <div className="space-y-1 text-right">
            <span className="text-[10px] text-amber-800 font-black uppercase tracking-wider block">
              {isAr ? 'عدد مبيعات الكريدي المعلقة' : 'Ventes en Crédit actives'}
            </span>
            <span className="text-2xl font-black text-amber-850 font-mono block">
              {unpaidSalesInvoicesCount} <span className="text-xs">{isAr ? 'فواتير' : 'Factures'}</span>
            </span>
          </div>
          <div className="bg-amber-500/20 p-3.5 rounded-2xl">
            <AlertCircle className="w-6 h-6 text-amber-700" />
          </div>
        </div>
      </div>

      {/* 3. Navigation between Views - Sub-ledger sections */}
      <div className="flex gap-2 bg-slate-200/80 p-1.5 rounded-2xl max-w-lg">
        <button
          onClick={() => { setActiveTab('customers'); setSelectedContact(null); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeTab === 'customers' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-650 hover:text-slate-900'
          }`}
        >
          {isAr ? 'ديون وفواتير الزبائن' : 'Créances Clients'}
        </button>
        <button
          onClick={() => { setActiveTab('suppliers'); setSelectedContact(null); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeTab === 'suppliers' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-650 hover:text-slate-900'
          }`}
        >
          {isAr ? 'ديون وفواتير الموردين' : 'Dettes Fournisseurs'}
        </button>
        <button
          onClick={() => { setActiveTab('transactions'); setSelectedContact(null); }}
          className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeTab === 'transactions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-650 hover:text-slate-900'
          }`}
        >
          {isAr ? 'أرشيف تسويات الديون' : 'Ajustements & Versements'}
        </button>
      </div>

      {/* 4. Filter / Search Bar */}
      <div className="relative">
        <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          placeholder={
            activeTab === 'transactions' 
              ? (isAr ? 'ابحث باسم العميل أو تفاصيل المعاملة...' : 'Chercher une opération de versement...')
              : (isAr ? 'ابحث باسم الزبون أو المورد أو رقم الهاتف...' : 'Filtrer les contacts...')
          }
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-slate-200/80 rounded-2xl pr-9 pl-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-600 font-medium"
        />
      </div>

      {/* 5. Left-Right Bento layout: Ledger List & Ledger details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Primary Contacts list */}
        <div className="lg:col-span-1 bg-white border border-slate-200/80 rounded-3xl p-5 space-y-4">
          <h3 className="text-xs font-black text-slate-900 border-b pb-2.5 flex items-center justify-between">
            <span>
              {activeTab === 'customers' 
                ? (isAr ? 'قائمة زبائن الصالون والمحل' : 'Clients de l\'Elégance')
                : activeTab === 'suppliers'
                ? (isAr ? 'قائمة موردين مستحضرات التجميل' : 'Nos Grossistes & Distributeurs')
                : (isAr ? 'الدفعات النشطة' : 'Opérations récentes')}
            </span>
            <span className="text-[10px] bg-slate-100 text-purple-900 font-bold px-2 py-0.5 rounded-full font-mono">
              {contacts.filter(c => c.type === (activeTab === 'customers' ? 'customer' : 'supplier')).length}
            </span>
          </h3>

          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {activeTab !== 'transactions' ? (
              contacts
                .filter(c => c.type === (activeTab === 'customers' ? 'customer' : 'supplier'))
                .filter(c => {
                  const query = searchQuery.toLowerCase();
                  return c.name.toLowerCase().includes(query) || c.phone.toLowerCase().includes(query);
                })
                .map(contact => {
                  const info = getContactDebtDetails(contact);
                  const isSelected = selectedContact?.id === contact.id;

                  return (
                    <div
                      key={contact.id}
                      onClick={() => setSelectedContact(contact)}
                      className={`p-3 rounded-2xl border text-right cursor-pointer transition flex items-center justify-between gap-3 ${
                        isSelected 
                          ? 'border-purple-600 bg-purple-50/20 shadow-xs' 
                          : 'border-slate-100 hover:border-slate-250 bg-slate-50/40'
                      }`}
                    >
                      <img
                        src={contact.photoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"}
                        className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-100"
                        alt={contact.name}
                      />
                      <div className="flex-1 space-y-0.5 min-w-0" style={{ direction: 'rtl' }}>
                        <span className="text-xs font-black text-slate-850 truncate block">{contact.name}</span>
                        <span className="text-[9.5px] text-slate-400 font-mono block">{contact.phone || (isAr ? 'بدون رقم' : 'Aucun numéro')}</span>
                      </div>

                      <div className="text-left font-mono shrink-0">
                        <span className={`text-xs font-black block ${info.balance > 0 ? 'text-red-650' : 'text-emerald-700'}`}>
                          {info.balance.toLocaleString()} {isAr ? 'ج.م' : 'DA'}
                        </span>
                        <span className="text-[8.5px] text-slate-400 block">{info.transactionsCount} عمليات</span>
                      </div>
                    </div>
                  );
                })
            ) : (
              // If archive tab active, output simple side filter view
              <div className="p-4 text-center rounded-2xl bg-amber-50 border border-amber-100 text-amber-800 text-[11px] font-bold leading-normal">
                {isAr 
                  ? 'اكتشف جميع التعديلات والدفعات اليدوية من الجدول الرئيسي بجانبك.' 
                  : 'Filtrez l\'historique global des règlements depuis la grille de droite.'}
              </div>
            )}
          </div>
        </div>

        {/* Detailed ledger block */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-3xl p-5" id="debts_subledger_detail">
          
          {selectedContact ? (
            // A Contact is clicked: show detail
            (() => {
              const info = getContactDebtDetails(selectedContact);

              return (
                <div className="space-y-5" style={{ direction: 'rtl' }}>
                  
                  {/* Ledger summary profile info */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedContact.photoUrl}
                        className="w-12 h-12 rounded-full object-cover border-2 border-purple-100 placeholder-square"
                        alt={selectedContact.name}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-sm font-black text-slate-850">{selectedContact.name}</h4>
                          <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded-full ${
                            selectedContact.type === 'customer' ? 'bg-blue-105 text-blue-700' : 'bg-purple-100 text-purple-700'
                          }`}>
                            {selectedContact.type === 'customer' ? (isAr ? 'زبون' : 'Client') : (isAr ? 'مورد' : 'Fournisseur')}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-450 font-mono block">تاريخ التسجيل: {new Date(selectedContact.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="bg-slate-100 py-1.5 px-3 rounded-2xl flex items-center gap-4">
                      <div className="text-center font-mono">
                        <span className="text-[9px] text-slate-450 block font-bold">{isAr ? 'الرصيد المستحق:' : 'Reste Du :'}</span>
                        <span className={`text-base font-black ${info.balance > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                          {info.balance.toLocaleString()} {isAr ? 'ج.م' : 'DA'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-2">
                    {selectedContact.type === 'customer' ? (
                      <>
                        <button
                          onClick={() => {
                            setCustTxType('borrow');
                            setShowCustTxForm(true);
                          }}
                          className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200/50 flex-1 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تسجيل دين زائد (اقتراض)' : 'Ajouter Dette (Crédit)'}</span>
                        </button>
                        <button
                          onClick={() => {
                            setCustTxType('pay');
                            setShowCustTxForm(true);
                          }}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/50 flex-1 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          <span>{isAr ? 'دفع / تسديد دفعة' : 'Encaisser un Versement'}</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setSupInvId('SUP-' + Math.floor(1000 + Math.random() * 9000));
                            setSupInvDesc('');
                            setSupInvTotal('');
                            setSupInvPaid('');
                            setShowSupInvForm(true);
                          }}
                          className="bg-purple-900 text-white hover:bg-purple-800 flex-1 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تسجيل فاتورة شراء (دين توريد)' : 'Facture Achat (Dette)'}</span>
                        </button>
                        <button
                          onClick={() => {
                            setCustTxType('pay');
                            setShowCustTxForm(true);
                          }}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/50 flex-1 py-1.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تسجيل دفعة مسددة للمورد' : 'Régler le Grossiste'}</span>
                        </button>
                      </>
                    )}
                  </div>

                  {/* Add Customer Debt Form */}
                  {showCustTxForm && (
                    <form onSubmit={handleAddCustomerTx} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-xs font-black text-slate-800">
                          {custTxType === 'borrow' 
                            ? (isAr ? 'إجراء دين يدوي جديد' : 'Nouveau crédit de cosmétiques')
                            : (isAr ? 'تسجيل وصل استلام مبلغ (تسديد دين)' : 'Versement ou remboursement perçu')}
                        </span>
                        <button 
                          type="button" 
                          onClick={() => setShowCustTxForm(false)}
                          className="text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Annuler'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'المبلغ المالي (ج.م):' : 'Montant Transaction :'}</label>
                          <input
                            type="number"
                            required
                            placeholder="0.00"
                            value={custTxAmount}
                            onChange={(e) => setCustTxAmount(e.target.value)}
                            className="w-full bg-white text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-600 font-mono font-bold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'ملاحظة أو بيان المعاملة:' : 'Note relative :'}</label>
                          <input
                            type="text"
                            placeholder={isAr ? 'اكتب ملاحظة توثيقية...' : 'Description libre...'}
                            value={custTxNotes}
                            onChange={(e) => setCustTxNotes(e.target.value)}
                            className="w-full bg-white text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-600"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl text-xs font-black transition cursor-pointer"
                      >
                        {isAr ? 'تأكيد التسجيل بالدفتر' : 'Mettre à jour le solde'}
                      </button>
                    </form>
                  )}

                  {/* Add Supplier Invoice Form */}
                  {showSupInvForm && (
                    <form onSubmit={handleAddSupplierInvoice} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-xs font-black text-slate-800">
                          {isAr ? 'تسجيل فاتورة شراء من مورد معتمد' : 'Saisir une Facture Grossiste'}
                        </span>
                        <button 
                          type="button" 
                          onClick={() => setShowSupInvForm(false)}
                          className="text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Annuler'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'رقم الفاتورة (الرمز المكتوب):' : 'Série de facture :'}</label>
                          <input
                            type="text"
                            required
                            placeholder="INV-5544"
                            value={supInvId}
                            onChange={(e) => setSupInvId(e.target.value)}
                            className="w-full bg-white text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-600 font-mono font-bold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'البيان (المنتجات الموردة):' : 'Marchandise (Cosmétique) :'}</label>
                          <input
                            type="text"
                            placeholder={isAr ? 'شحنة أحمر شفاه، عطور، كوزمتكس...' : 'Kit maquillage, Dior, Chanel...'}
                            value={supInvDesc}
                            onChange={(e) => setSupInvDesc(e.target.value)}
                            className="w-full bg-white text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-600"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'المجموع الكلي للفاتورة:' : 'Total net facture :'}</label>
                          <input
                            type="number"
                            required
                            placeholder="25000"
                            value={supInvTotal}
                            onChange={(e) => setSupInvTotal(e.target.value)}
                            className="w-full bg-white text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-600 font-mono font-bold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'المبلغ المدفوع فوراً (التسبيق كاش):' : 'Acompte déjà versé :'}</label>
                          <input
                            type="number"
                            placeholder="10000"
                            value={supInvPaid}
                            onChange={(e) => setSupInvPaid(e.target.value)}
                            className="w-full bg-white text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-600 font-mono font-bold"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'ملاحظات إضافية:' : 'Commentaires :'}</label>
                        <input
                          type="text"
                          placeholder={isAr ? 'شحن بريدي مع المندوب...' : 'Payable à 30 jours...'}
                          value={supInvNotes}
                          onChange={(e) => setSupInvNotes(e.target.value)}
                          className="w-full bg-white text-xs border rounded-lg px-2.5 py-1.5 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-purple-900 hover:bg-purple-855 text-white py-2 rounded-xl text-xs font-black transition cursor-pointer"
                      >
                        {isAr ? 'حفظ وإيداع فاتورة الشراء بالثوابت' : 'Enregistrer la commande'}
                      </button>
                    </form>
                  )}

                  {/* Supplier Repay Modal Form */}
                  {showSupRepayForm && selectedInvoiceForRepay && (
                    <form onSubmit={handleSupplierInvoiceRepayment} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-xs font-black text-slate-800">
                          {isAr ? `تنزيل دفعة مالية للفاتورة رقم: ${selectedInvoiceForRepay.id}` : `Réduction dette facture ${selectedInvoiceForRepay.id}`}
                        </span>
                        <button 
                          type="button" 
                          onClick={() => { setShowSupRepayForm(false); setSelectedInvoiceForRepay(null); }}
                          className="text-slate-400 hover:text-slate-705 text-xs font-bold cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Annuler'}
                        </button>
                      </div>

                      <div className="bg-purple-100/50 p-2.5 rounded-lg border text-[11px] text-purple-950 font-bold space-y-1">
                        <p>{isAr ? 'البيان:' : 'Marchandise :'} {selectedInvoiceForRepay.itemsDescription}</p>
                        <p>{isAr ? 'الحد الأقصى للدين المعلق:' : 'Solde restant :'} {(selectedInvoiceForRepay.totalAmount - selectedInvoiceForRepay.paidAmount).toLocaleString()} {isAr ? 'ج.م' : 'DA'}</p>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-bold block">{isAr ? 'المبلغ المدفوع حالياً للمورد:' : 'Montant payé :'}</label>
                        <input
                          type="number"
                          required
                          placeholder="0.00"
                          value={repayAmount}
                          onChange={(e) => setRepayAmount(e.target.value)}
                          className="w-full bg-white text-xs border rounded-lg px-2.5 py-2 focus:outline-none focus:ring-1 focus:ring-purple-600 font-mono font-extrabold"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-650 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs transition cursor-pointer"
                      >
                        {isAr ? 'تأكيد تنزيل الدفعة' : 'Payer'}
                      </button>
                    </form>
                  )}

                  {/* Unpaid / Credit invoices specific lists */}
                  {selectedContact.type === 'customer' && info.creditSalesList.length > 0 && (
                    <div className="space-y-2 border-t pt-4">
                      <h5 className="text-[11.5px] font-black text-rose-800 flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        <span>{isAr ? 'الفواتير والطلبات غير المدفوعة بالكامل (مبيعات كريدي):' : 'Factures de crédit en suspens :'}</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {info.creditSalesList.map(sale => (
                          <div key={sale.id} className="p-3 bg-red-50/40 rounded-2xl border border-red-100 flex flex-col justify-between gap-2 text-right">
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-mono text-purple-900 font-bold uppercase block">{sale.id}</span>
                              <span className="text-[9.5px] text-slate-400 font-mono block">{new Date(sale.saleDate).toLocaleDateString()}</span>
                              <span className="text-[9.5px] text-slate-600 font-sans block">{sale.items.map(i => i.nameAr).join('، ')}</span>
                            </div>

                            <div className="flex justify-between items-center border-t border-red-50/80 pt-2 font-mono">
                              <span className="text-xs font-black text-slate-800">{sale.finalTotal} {isAr ? 'ج.م' : 'DA'}</span>
                              <button
                                onClick={() => {
                                  // repay invoice fully or partly helper
                                  const confirmRepay = window.confirm(isAr 
                                    ? `هل تريد تأكيد دفع كامل دين الفاتورة بمبلغ ${sale.finalTotal} ج.م؟`
                                    : `Régler entièrement la facture d'un montant de ${sale.finalTotal} DZD ?`
                                  );
                                  if (confirmRepay) {
                                    // create a dynamic payback transaction
                                    const tx: DebtTransaction = {
                                      id: 'tx-fin-' + Math.random().toString(36).substr(2, 9),
                                      contactId: selectedContact.id,
                                      contactName: selectedContact.name,
                                      contactType: 'customer',
                                      type: 'pay',
                                      amount: sale.finalTotal,
                                      date: new Date().toISOString(),
                                      invoiceId: sale.id,
                                      notes: isAr ? `تسديد آلي لكامل الفاتورة المعلقة ${sale.id}` : `Solde facture ${sale.id}`
                                    };
                                    onSaveDebtTransaction(tx);
                                  }
                                }}
                                className="bg-emerald-650 hover:bg-emerald-700 text-white px-2 py-0.5 rounded text-[9px] font-bold transition cursor-pointer"
                              >
                                {isAr ? 'تسديد سريع بالفاتورة' : 'Éclater dette'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Supplier Invoices grid lists */}
                  {selectedContact.type === 'supplier' && supplierInvoices.filter(i => i.supplierId === selectedContact.id).length > 0 && (
                    <div className="space-y-2 border-t pt-4">
                      <h5 className="text-[11.5px] font-black text-purple-900 flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        <span>{isAr ? 'فواتير الاستيراد والتوريد المدونة:' : 'Factures d\'approvisionnements enregistrées :'}</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {supplierInvoices
                          .filter(i => i.supplierId === selectedContact.id)
                          .map(inv => (
                            <div key={inv.id} className="p-3 bg-indigo-50/20 border border-indigo-100 rounded-2xl flex flex-col justify-between gap-3 text-right">
                              <div className="space-y-1">
                                <div className="flex justify-between items-start">
                                  <span className="text-[10px] bg-indigo-100 text-indigo-850 px-2 py-0.5 rounded-full font-bold font-mono">{inv.id}</span>
                                  <span className={`text-[9.5px] px-2 py-0.5 rounded font-black ${
                                    inv.status === 'paid' 
                                      ? 'bg-emerald-100 text-emerald-800' 
                                      : inv.status === 'partial' 
                                      ? 'bg-amber-100 text-amber-800' 
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {inv.status === 'paid' ? (isAr ? 'مدفوعة' : 'Réglée') : inv.status === 'partial' ? (isAr ? 'جزئي' : 'Partiel') : (isAr ? 'غير مدفوعة' : 'Impayée')}
                                  </span>
                                </div>
                                <span className="text-[9.5px] text-slate-450 font-mono block">{new Date(inv.date).toLocaleDateString()}</span>
                                <p className="text-xs text-slate-700 leading-normal font-sans">{inv.itemsDescription}</p>
                              </div>

                              <div className="border-t border-slate-100/80 pt-2 flex justify-between items-center text-xs font-mono">
                                <span className="text-[10px] text-slate-450">{isAr ? 'المبلغ الإجمالي:' : 'Total :'} {inv.totalAmount}</span>
                                <span className="text-red-650 font-black">{isAr ? 'الدين المتبقي:' : 'Reste :'} {inv.debtAmount}</span>
                              </div>

                              {inv.debtAmount > 0 && (
                                <button
                                  onClick={() => {
                                    setSelectedInvoiceForRepay(inv);
                                    setRepayAmount(inv.debtAmount.toString());
                                    setShowSupRepayForm(true);
                                  }}
                                  className="w-full bg-purple-900 text-white rounded py-1 text-[10px] font-bold hover:bg-purple-800 transition cursor-pointer"
                                >
                                  {isAr ? 'تسديد قسط من الفاتورة' : 'Payer un acompte'}
                                </button>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Ledger Logs list block */}
                  <div className="space-y-2 border-t pt-4">
                    <h5 className="text-[11.5px] font-black text-slate-850 flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-purple-650" />
                      <span>{isAr ? 'كشف حركة الحساب التفصيلية (الأرشيف):' : 'Relevé de compte chronologique :'}</span>
                    </h5>

                    {info.txsList.length === 0 && (!info.creditSalesList || info.creditSalesList.length === 0) ? (
                      <p className="text-[11px] text-slate-400 italic text-center py-4">{isAr ? 'لا توجد دفعات أو تعديلات سابقة مسجلة يدوياً.' : 'Aucun versement ou crédit manuel.'}</p>
                    ) : (
                      <div className="bg-slate-50 border border-slate-150/80 rounded-2xl overflow-hidden divide-y divide-slate-150 font-sans">
                        {info.txsList.map(tx => (
                          <div key={tx.id} className="p-3 text-[11px] flex justify-between items-center gap-3">
                            <div className="flex items-center gap-2">
                              {tx.type === 'borrow' ? (
                                <span className="bg-red-100 p-1 rounded-lg"><ArrowUpRight className="w-3.5 h-3.5 text-red-700" /></span>
                              ) : (
                                <span className="bg-emerald-100 p-1 rounded-lg"><ArrowDownLeft className="w-3.5 h-3.5 text-emerald-700" /></span>
                              )}
                              <div>
                                <span className="font-extrabold text-slate-800">
                                  {tx.type === 'borrow' 
                                    ? (isAr ? 'دين مسجل (+)' : 'Dette Ajoutée (+)') 
                                    : (isAr ? 'مبلغ مسدد (-)' : 'Règlement Versé (-)')}
                                </span>
                                <span className="text-[9px] text-slate-400 font-mono block">{new Date(tx.date).toLocaleString()}</span>
                                {tx.notes && <span className="text-[9.5px] text-slate-500 block">📝 {tx.notes}</span>}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-slate-800">{tx.amount.toLocaleString()} {isAr ? 'ج.م' : 'DA'}</span>
                              <button
                                onClick={() => {
                                  if (window.confirm(isAr ? 'هل تريد بالتأكيد إلغاء وحذف هذه التسوية من الدفتر؟' : 'Supprimer ce versement ?')) {
                                    onDeleteDebtTransaction(tx.id);
                                  }
                                }}
                                className="text-slate-400 hover:text-red-500 transition cursor-pointer"
                                title={isAr ? 'حذف المعاملة' : 'Retirer'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              );
            })()
          ) : (
            // Idle View screen
            <div className="h-full min-h-[300px] flex flex-col justify-center items-center text-center p-6 space-y-4">
              <div className="p-4 bg-purple-50 rounded-full border border-purple-100">
                <Users className="w-10 h-10 text-purple-600" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-slate-800">
                  {isAr ? 'يرجى اختيار عميل أو مورد لمعاينة كشف حسابه المعلق' : 'Sélectionnez un tiers dans la liste'}
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  {isAr 
                    ? 'اضغط على أي اسم في القائمة الجانبية لتنزيل الفواتير المترتبة، الأرصدة المدونة، كشفيات الديون وحركات الدفع.'
                    : 'Permet d\'injecter des versements, de logger des traites d\'achat, ou de pointer des factures spécifiques.'}
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* 6. Archives of past debt payments list (If tab toggled) */}
      {activeTab === 'transactions' && (
        <div className="bg-white border rounded-3xl p-5 space-y-4" style={{ direction: 'rtl' }}>
          <h4 className="text-xs font-black text-slate-900 border-b pb-2 flex items-center justify-between">
            <span>{isAr ? 'مستندات ورقيات وسجل الدفعات الإجمالي بالمحل' : 'Registre des versements de fonds'}</span>
            <span className="text-[10px] bg-slate-100 text-purple-900 font-extrabold px-2.5 py-0.5 rounded-full">{debtTransactions.length} دفعات</span>
          </h4>

          {debtTransactions.length === 0 ? (
            <div className="p-12 text-center text-slate-405 italic">
              {isAr ? 'لم تسجل أي حركة دين أو دفعات تسوية بعد.' : 'Aucun versement de dette enregistré dans le système.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs" style={{ direction: 'rtl' }}>
                <thead>
                  <tr className="bg-slate-50 text-slate-450 uppercase font-black text-[9.5px] border-b">
                    <th className="py-2.5 px-3">{isAr ? 'رقم المعاملة' : 'Op ID'}</th>
                    <th className="py-2.5 px-3">{isAr ? 'العميل معني' : 'Nom du Tiers'}</th>
                    <th className="py-2.5 px-3">{isAr ? 'النوع' : 'Rôle'}</th>
                    <th className="py-2.5 px-3">{isAr ? 'الحركة' : 'Nature'}</th>
                    <th className="py-2.5 px-3">{isAr ? 'التاريخ والوقت والجدولة' : 'Horodatage'}</th>
                    <th className="py-2.5 px-3">{isAr ? 'البيان' : 'Commentaire'}</th>
                    <th className="py-2.5 px-3 text-left">{isAr ? 'القيمة' : 'Montant'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {debtTransactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 font-mono text-[10px] font-bold text-slate-400">{tx.id}</td>
                      <td className="py-2.5 px-3 font-extrabold text-slate-800">{tx.contactName}</td>
                      <td className="py-2.5 px-3">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          tx.contactType === 'customer' ? 'bg-blue-50 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {tx.contactType === 'customer' ? (isAr ? 'زبون' : 'Client') : (isAr ? 'مورد' : 'Fournisseur')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        {tx.type === 'borrow' ? (
                          <span className="text-red-650 font-bold flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span>{isAr ? 'دين زائد' : 'Dette'}</span>
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <TrendingDown className="w-3.5 h-3.5" />
                            <span>{isAr ? 'دفعة مسددة' : 'Règlement'}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-450 font-mono text-[10.5px]">{new Date(tx.date).toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-slate-500 text-[10.5px] max-w-xs truncate">{tx.notes || '-'}</td>
                      <td className="py-2.5 px-3 text-left font-mono font-black text-slate-800">{tx.amount.toLocaleString()} {isAr ? 'ج.م' : 'DA'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
