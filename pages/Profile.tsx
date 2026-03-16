import React, { useEffect, useState } from 'react';
import { Customer, Order, Invoice } from '../types';
import { FileText, Package, Clock } from 'lucide-react';

interface ProfileProps {
  user: Customer;
}

const ProfilePage: React.FC<ProfileProps> = ({ user }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'invoices'>('orders');

  useEffect(() => {
    fetch(`http://localhost:3001/api/orders/user/${user.customer_id}`)
      .then(r => r.json())
      .then(setOrders);
    
    fetch(`http://localhost:3001/api/invoices/user/${user.customer_id}`)
      .then(r => r.json())
      .then(setInvoices);
  }, [user.customer_id]);

  const getStatusBadge = (status: string) => {
    const styles = {
      completed: 'bg-green-100 text-green-800',
      reserved: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    const labels = { completed: 'Выполнен', reserved: 'В резерве', pending: 'Ожидает', cancelled: 'Отменен' };
    // @ts-ignore
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100'}`}>{labels[status] || status}</span>;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Здравствуйте, {user.first_name}!</h1>
        <p className="text-gray-500">Почта: {user.email} | Телефон: {user.phone}</p>
      </div>

      <div className="flex space-x-4 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('orders')}
          className={`pb-2 px-4 font-medium ${activeTab === 'orders' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
        >
          История заказов
        </button>
        <button 
          onClick={() => setActiveTab('invoices')}
          className={`pb-2 px-4 font-medium ${activeTab === 'invoices' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
        >
          Счета и Накладные
        </button>
      </div>

      {activeTab === 'orders' ? (
        <div className="space-y-4">
          {orders.length === 0 && <p className="text-gray-500">Заказов пока нет.</p>}
          {orders.map(order => (
            <div key={order.order_id} className="bg-white border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <span className="font-bold text-lg mr-2">Заказ #{order.order_id}</span>
                  <span className="text-gray-500 text-sm">{new Date(order.order_date).toLocaleDateString()}</span>
                </div>
                {getStatusBadge(order.status)}
              </div>
              <div className="border-t pt-2 mt-2">
                {/* @ts-ignore */}
                {order.items && order.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-sm py-1">
                    <span>{item.title} x {item.quantity}</span>
                    <span>${Number(item.unit_price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                <span>Итого:</span>
                <span>${Number(order.net_amount).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {invoices.length === 0 && <p className="text-gray-500">Счетов пока нет.</p>}
          {invoices.map(inv => (
            <div key={inv.invoice_id} className="bg-white border rounded-lg p-4 shadow-sm flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="text-blue-500" />
                  <span className="font-bold">{inv.invoice_number}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">От: {new Date(inv.invoice_date).toLocaleDateString()}</p>
                <p className="text-xs text-gray-500">К заказу #{inv.order_id}</p>
              </div>
              <div className="text-right">
                <div className="font-bold text-lg">${Number(inv.total_amount).toFixed(2)}</div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Оплачено</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;