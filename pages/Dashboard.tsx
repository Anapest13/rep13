import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Promotion } from '../types';
import { Input, Button } from '../components/UI';

interface DashboardProps {
  promotions: Promotion[];
}

const Dashboard: React.FC<DashboardProps> = ({ promotions }) => {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [impactData, setImpactData] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    fetchSales();
    fetch('http://localhost:3001/api/reports/promotions-impact')
      .then(r => r.json())
      .then(setImpactData)
      .catch(console.error);
  }, []);

  const fetchSales = () => {
    let url = 'http://localhost:3001/api/reports/sales';
    const params = new URLSearchParams();
    if (dateRange.start) params.append('start_date', dateRange.start);
    if (dateRange.end) params.append('end_date', dateRange.end);
    if (params.toString()) url += `?${params.toString()}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        const formatted = data.map((d: any) => ({
          date: new Date(d.date).toLocaleDateString('ru-RU'),
          amount: Number(d.total)
        }));
        setSalesData(formatted);
      });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Панель администратора</h1>
        <div className="flex gap-2 items-end bg-white p-2 rounded shadow-sm">
           <Input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} />
           <Input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} />
           <Button onClick={fetchSales}>Фильтр</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Динамика выручки</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={3} dot={{r:4}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Promotion Impact Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Эффективность акций (Выручка)</h3>
          <p className="text-xs text-gray-500 mb-2">Сравнение выручки за период акции и за такой же период ДО неё.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={impactData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar name="До акции" dataKey="before" fill="#9ca3af" />
                <Bar name="Во время акции" dataKey="during" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Promotions List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b">
           <h3 className="text-lg font-bold">Активные и прошедшие акции</h3>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Акция</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Даты</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Код</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Условие</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {promotions.map(p => (
              <tr key={p.promotion_id}>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{p.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(p.start_date).toLocaleDateString()} — {new Date(p.end_date).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-sm font-mono bg-gray-50 w-min rounded">{p.code_word}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                   {p.discount_type === 'percentage' ? `-${p.discount_value}%` : `-$${p.discount_value}`}
                   {p.min_purchase_amount ? ` (от $${p.min_purchase_amount})` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;