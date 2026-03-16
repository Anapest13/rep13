import React, { useState, useEffect } from 'react';
import { Book, Promotion } from '../types';
import { Button, Input } from '../components/UI';
import { Tag } from 'lucide-react';

interface CartProps {
  cart: { book: Book, qty: number }[];
  onRemove: (id: number) => void;
  onCheckout: (type: 'sale' | 'reservation', promoData?: { id: number, discount: number }) => void;
}

const CartPage: React.FC<CartProps> = ({ cart, onRemove, onCheckout }) => {
  const [promoCode, setPromoCode] = useState('');
  const [activePromo, setActivePromo] = useState<Promotion | null>(null);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:3001/api/promotions').then(r => r.json()).then(setPromotions).catch(()=>{});
  }, []);

  const total = cart.reduce((sum, item) => sum + (item.book.price * item.qty), 0);
  
  const calculateDiscount = () => {
    if (!activePromo) return 0;
    if (activePromo.min_purchase_amount && total < activePromo.min_purchase_amount) return 0;
    
    if (activePromo.discount_type === 'percentage') {
      return total * (activePromo.discount_value / 100);
    }
    return activePromo.discount_value;
  };

  const discount = calculateDiscount();
  const finalTotal = Math.max(0, total - discount);

  const applyPromo = () => {
    const promo = promotions.find(p => p.code_word.toLowerCase() === promoCode.toLowerCase() && p.is_active);
    if (!promo) {
      setError('Промокод не найден или истек');
      setActivePromo(null);
      return;
    }
    if (promo.min_purchase_amount && total < promo.min_purchase_amount) {
      setError(`Минимальная сумма заказа для этого кода: $${promo.min_purchase_amount}`);
      setActivePromo(null);
      return;
    }
    setActivePromo(promo);
    setError('');
  };

  if (cart.length === 0) return <div className="p-12 text-center text-gray-500">Ваша корзина пуста.</div>;

  return (
    <div className="bg-white rounded-lg shadow p-6 max-w-3xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Корзина</h2>
      <div className="divide-y divide-gray-200">
        {cart.map((item) => (
          <div key={item.book.book_id} className="py-4 flex justify-between items-center">
            <div>
              <h3 className="font-medium text-gray-900">{item.book.title}</h3>
              <p className="text-sm text-gray-500">${Number(item.book.price).toFixed(2)} x {item.qty}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-bold text-lg">${(item.book.price * item.qty).toFixed(2)}</span>
              <button onClick={() => onRemove(item.book.book_id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Удалить</button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t pt-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="w-full sm:w-1/2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Есть промокод?</label>
            <div className="flex gap-2">
              <div className="relative flex-grow">
                <Input 
                  placeholder="Введите код" 
                  value={promoCode} 
                  onChange={e => setPromoCode(e.target.value)} 
                />
                <Tag className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
              </div>
              <Button onClick={applyPromo} variant="secondary">OK</Button>
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            {activePromo && <p className="text-green-600 text-xs mt-1">Промокод "{activePromo.name}" применен!</p>}
          </div>

          <div className="w-full sm:w-1/2 text-right space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Сумма:</span>
              <span>${total.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span>Скидка:</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold text-gray-900 border-t pt-2">
              <span>Итого:</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>
            
            <div className="flex gap-2 justify-end mt-4">
              <Button onClick={() => onCheckout('reservation')} variant="secondary" disabled={cart.some(i => i.book.quantity_in_stock === 0)}>
                Забронировать
              </Button>
              <Button 
                onClick={() => onCheckout('sale', activePromo ? { id: activePromo.promotion_id, discount } : undefined)}
              >
                Оформить заказ
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;