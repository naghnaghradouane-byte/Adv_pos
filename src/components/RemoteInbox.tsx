import React from 'react';
import { Smartphone, Check, User, XCircle, Clock } from 'lucide-react';
import { TranslationKeys } from '../locales';
import { RemoteOrder } from '../types';

interface RemoteInboxProps {
  t: TranslationKeys;
  lang: 'ar' | 'fr';
  orders: RemoteOrder[];
  onUpdateOrderStatus: (id: string, status: 'approved' | 'rejected') => { success: boolean; error?: string };
}

export default function RemoteInbox({
  t,
  lang,
  orders,
  onUpdateOrderStatus
}: RemoteInboxProps) {

  const handleApprove = (orderId: string) => {
    const res = onUpdateOrderStatus(orderId, 'approved');
    if (!res.success) {
      alert(lang === 'ar' ? 'عفواً! الكمية المتوفرة بالمستودع لا تكفي لتلبية هذا الطلب عن بعد.' : 'Stock insuffisant pour approuver cette commande à distance.');
    }
  };

  const handleReject = (orderId: string) => {
    onUpdateOrderStatus(orderId, 'rejected');
  };

  return (
    <div className="w-full" id="remote_inbox_view">
      {/* Inbox List (Merchant Side) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-3 border-b">
          <div>
            <h2 className="text-md font-bold text-slate-900 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-blue-500 animate-pulse" />
              {t.remoteOrders} ({orders.filter(o => o.status === 'pending').length})
            </h2>
            <p className="text-xs text-slate-400">الطلبات الواردة من تطبيق الزبائن لحجز مستحضرات التجميل مسبقا</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="py-24 text-center text-slate-400">
            <Smartphone className="w-12 h-12 mx-auto opacity-10 text-blue-900" />
            <p className="text-xs font-bold mt-2">لا يوجد طلبات عن بعد واردة حالياً.</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1" id="remote_orders_list">
            {orders.map((order) => {
              const statusColors = {
                pending: 'bg-amber-500/10 text-amber-700 border-amber-500/30',
                approved: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
                rejected: 'bg-red-500/10 text-red-700 border-red-500/30'
              };

              return (
                <div
                  key={order.id}
                  className="p-4 rounded-xl border border-slate-150 bg-slate-50/40 hover:border-blue-300 transition duration-300 space-y-3"
                  id={`remote_order_row_${order.id}`}
                >
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-slate-900">{order.id}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${statusColors[order.status]}`}>
                          {order.status === 'pending' ? t.pending : order.status === 'approved' ? t.approved : t.rejected}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-blue-500" />
                        {order.customerName} ({order.customerPhone})
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-mono font-black text-blue-600 block">{order.total} ج.م</span>
                    </div>
                  </div>

                  {/* Items Ordered */}
                  <div className="bg-white p-3 rounded-lg border text-xs divide-y space-y-1.5 divide-slate-100">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between py-1 items-center font-mono">
                        <div>
                          <p className="font-bold text-slate-700">{lang === 'ar' ? item.nameAr : item.nameFr}</p>
                          <span className="text-[9px] text-slate-400">
                            {item.qty} x {item.priceSelected} ج.م ({item.unit === 'pieces' ? 'قطعة' : item.unit === 'pack' ? 'حزمة' : 'علبة'})
                          </span>
                        </div>
                        <span className="font-bold text-slate-800">{item.subtotal} ج.م</span>
                      </div>
                    ))}
                  </div>

                  {/* Action buttons if Pending */}
                  {order.status === 'pending' && (
                    <div className="flex justify-end gap-2 text-[10px] font-bold">
                      <button
                        onClick={() => handleReject(order.id)}
                        className="bg-red-50 hover:bg-red-100/80 text-red-700 px-3.5 py-1.5 rounded-lg border border-red-200/40 transition duration-300"
                      >
                        {t.reject}
                      </button>
                      <button
                        onClick={() => handleApprove(order.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg transition duration-300 shadow-md flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {t.approve}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
