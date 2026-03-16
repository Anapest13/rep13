import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { BookOpen, ShoppingCart, User, LogOut, Package } from 'lucide-react';

// Data & Types
import { INITIAL_BOOKS, INITIAL_AUTHORS, INITIAL_PROMOTIONS } from './data';
import { Book, Customer, Promotion } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import CartPage from './pages/Cart';
import ProfilePage from './pages/Profile';
import { LoginPage, RegisterPage } from './pages/Auth';
import { Button, Modal, Input, Label } from './components/UI';

// --- Management Page (Admin) ---
const ManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'books' | 'authors' | 'publishers' | 'promotions'>('books');
  const [items, setItems] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetch(`http://localhost:3001/api/${activeTab}`)
      .then(r => r.json())
      .then(d => setItems(Array.isArray(d) ? d : []))
      .catch(err => console.error("Ошибка загрузки:", err));
  }, [activeTab, refreshKey]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch(`http://localhost:3001/api/${activeTab}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    .then(res => res.json())
    .then(() => {
      setShowModal(false);
      setFormData({});
      setRefreshKey(k => k + 1);
      alert('Запись успешно добавлена!');
    })
    .catch(err => alert('Ошибка сохранения: ' + err));
  };

  const renderFormFields = () => {
    switch (activeTab) {
      case 'books':
        return (
          <>
            <Label>Название книги</Label><Input onChange={e=>setFormData({...formData, title: e.target.value})} required/>
            <Label>ISBN</Label><Input onChange={e=>setFormData({...formData, isbn: e.target.value})} required/>
            <div className="flex gap-2">
               <div className="w-1/2"><Label>Цена</Label><Input type="number" step="0.01" onChange={e=>setFormData({...formData, price: e.target.value})} required/></div>
               <div className="w-1/2"><Label>Количество</Label><Input type="number" onChange={e=>setFormData({...formData, quantity_in_stock: e.target.value})} required/></div>
            </div>
            <Label>ID Издательства</Label><Input type="number" onChange={e=>setFormData({...formData, publisher_id: e.target.value})} required/>
            <Label>ID Авторов (через запятую)</Label>
            <Input 
              placeholder="1, 2" 
              onChange={e=>setFormData({...formData, author_ids: e.target.value.split(',').map((s:string) => Number(s.trim()))})} 
            />
            <Label>Год издания</Label><Input type="number" onChange={e=>setFormData({...formData, publication_year: e.target.value})} required/>
            <Label>URL Обложки</Label><Input onChange={e=>setFormData({...formData, cover_image_url: e.target.value})} />
            <Label>Описание</Label><Input onChange={e=>setFormData({...formData, description: e.target.value})} />
          </>
        );
      case 'authors':
        return (
          <>
            <Label>ФИО Автора</Label><Input onChange={e=>setFormData({...formData, name: e.target.value})} required/>
            <Label>Биография</Label><Input onChange={e=>setFormData({...formData, biography: e.target.value})} />
          </>
        );
      case 'publishers':
        return (
          <>
            <Label>Название Издательства</Label><Input onChange={e=>setFormData({...formData, name: e.target.value})} required/>
            <Label>Email</Label><Input type="email" onChange={e=>setFormData({...formData, email: e.target.value})} />
            <Label>Телефон</Label><Input onChange={e=>setFormData({...formData, phone: e.target.value})} />
          </>
        );
      case 'promotions':
        return (
          <>
            <Label>Название акции</Label><Input onChange={e=>setFormData({...formData, name: e.target.value})} required/>
            <Label>Кодовое слово</Label><Input onChange={e=>setFormData({...formData, code_word: e.target.value})} required/>
            <div className="flex gap-2">
              <div className="w-1/2"><Label>Размер скидки</Label><Input type="number" onChange={e=>setFormData({...formData, discount_value: e.target.value})} required/></div>
              <div className="w-1/2">
                <Label>Тип</Label>
                <select className="w-full border p-2 rounded" onChange={e=>setFormData({...formData, discount_type: e.target.value})}>
                  <option value="percentage">Процент %</option>
                  <option value="fixed">Сумма $</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="w-1/2"><Label>Начало</Label><Input type="date" onChange={e=>setFormData({...formData, start_date: e.target.value})} required/></div>
              <div className="w-1/2"><Label>Конец</Label><Input type="date" onChange={e=>setFormData({...formData, end_date: e.target.value})} required/></div>
            </div>
          </>
        );
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Управление базой данных</h1>
        <Button onClick={() => setShowModal(true)}>+ Добавить запись</Button>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['books', 'authors', 'publishers', 'promotions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize
                ${activeTab === tab 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
            >
              {tab === 'books' ? 'Книги' : tab === 'authors' ? 'Авторы' : tab === 'publishers' ? 'Издательства' : 'Акции'}
            </button>
          ))}
        </nav>
      </div>

      {/* Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="max-h-96 overflow-y-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Основная информация</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Дополнительно</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item: any, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.book_id || item.author_id || item.publisher_id || item.promotion_id}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {item.title || item.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {activeTab === 'books' && `Цена: $${item.price} | Склад: ${item.quantity_in_stock}`}
                    {activeTab === 'promotions' && `Код: ${item.code_word} | Скидка: ${item.discount_value}`}
                    {(activeTab === 'authors' || activeTab === 'publishers') && (item.email || item.phone || 'Нет доп. данных')}
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-center text-gray-500">Записей не найдено</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Создание новой записи">
        <form onSubmit={handleSubmit} className="space-y-4">
          {renderFormFields()}
          <div className="pt-4">
            <Button type="submit" className="w-full">Сохранить</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// --- MAIN APP ---
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<Customer | null>(null);
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [promotions, setPromotions] = useState<Promotion[]>(INITIAL_PROMOTIONS);
  const [publishers, setPublishers] = useState<any[]>([]);
  const [authors, setAuthors] = useState<any[]>(INITIAL_AUTHORS);
  const [cart, setCart] = useState<{ bookId: number, qty: number }[]>([]);

  // Initial Data Fetch
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bRes, pRes, pubRes, aRes] = await Promise.all([
           fetch('http://localhost:3001/api/books'),
           fetch('http://localhost:3001/api/promotions'),
           fetch('http://localhost:3001/api/publishers'),
           fetch('http://localhost:3001/api/authors')
        ]);
        
        const bData = await bRes.json();
        const pData = await pRes.json();
        const pubData = await pubRes.json();
        const aData = await aRes.json();

        if (Array.isArray(bData)) setBooks(bData);
        if (Array.isArray(pData)) setPromotions(pData);
        if (Array.isArray(pubData)) setPublishers(pubData);
        if (Array.isArray(aData)) setAuthors(aData);
      } catch (error) {
        console.warn('Сервер недоступен, используются демо-данные');
      }
    };
    fetchData();
  }, [currentUser]); // Refresh when user changes/logs in

  const addToCart = (bookId: number) => {
    setCart(prev => {
      const exists = prev.find(i => i.bookId === bookId);
      if (exists) {
        return prev.map(i => i.bookId === bookId ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { bookId, qty: 1 }];
    });
  };

  const handleCheckout = (type: 'sale' | 'reservation', promoData?: { id: number, discount: number }) => {
    if (!currentUser) {
      alert('Пожалуйста, войдите в систему или зарегистрируйтесь!');
      return;
    }

    const total = cart.reduce((sum, i) => {
      const book = books.find(b => b.book_id === i.bookId);
      return sum + (book ? book.price * i.qty : 0);
    }, 0);
    
    const discount = promoData?.discount || 0;
    const net = Math.max(0, total - discount);

    // Build items payload
    const itemsPayload = cart.map(i => {
      const book = books.find(b => b.book_id === i.bookId);
      return book ? { book, qty: i.qty } : null;
    }).filter(Boolean);

    fetch('http://localhost:3001/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_id: currentUser.customer_id,
        items: itemsPayload,
        total_amount: total,
        discount_amount: discount,
        net_amount: net,
        promotion_id: promoData?.id,
        order_type: type
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) throw new Error(data.error);
      alert(type === 'sale' ? `Заказ оформлен! №${data.orderId}` : `Бронь создана! №${data.orderId}`);
      setCart([]);
      // Reload books to update stock UI
      fetch('http://localhost:3001/api/books').then(r => r.json()).then(setBooks);
    })
    .catch(err => alert('Ошибка при заказе: ' + err.message));
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
        <nav className="bg-white shadow sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link to="/" className="flex-shrink-0 flex items-center gap-2 group">
                  <div className="bg-blue-600 text-white p-2 rounded-lg group-hover:bg-blue-700 transition">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <span className="font-bold text-xl tracking-tight">Книга24</span>
                </Link>
                <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                  <NavLink to="/">Витрина</NavLink>
                  {currentUser?.isAdmin && <NavLink to="/dashboard">Аналитика</NavLink>}
                  {currentUser?.isAdmin && <NavLink to="/management">База Данных</NavLink>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                {currentUser ? (
                  <>
                    <Link to="/cart" className="relative p-2 text-gray-500 hover:text-blue-600 transition">
                      <ShoppingCart className="h-6 w-6" />
                      {cart.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full border-2 border-white">
                          {cart.reduce((a, b) => a + b.qty, 0)}
                        </span>
                      )}
                    </Link>
                    <Link to="/profile" className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition">
                       <User className="h-5 w-5 text-gray-400" />
                       <span className="hidden md:block">{currentUser.first_name}</span>
                    </Link>
                    <button 
                      onClick={() => { setCurrentUser(null); setCart([]); }} 
                      className="text-gray-400 hover:text-red-500 transition"
                      title="Выйти"
                    >
                      <LogOut className="h-5 w-5" />
                    </button>
                  </>
                ) : (
                  <div className="flex gap-3">
                    <Link to="/login"><Button variant="secondary" className="text-sm">Войти</Button></Link>
                    <Link to="/register"><Button className="text-sm">Регистрация</Button></Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={
              <Marketplace 
                books={books} 
                authors={authors} 
                publishers={publishers} 
                onAddToCart={addToCart} 
              />
            } />
            <Route path="/login" element={<LoginPage onLogin={setCurrentUser} />} />
            <Route path="/register" element={<RegisterPage />} />
            
            <Route path="/cart" element={
              <CartPage 
                cart={cart.map(c => ({ book: books.find(b=>b.book_id===c.bookId)!, qty: c.qty })).filter(c=>c.book)} 
                onRemove={id => setCart(p => p.filter(x => x.bookId !== id))} 
                onCheckout={handleCheckout} 
              />
            } />
            
            <Route path="/profile" element={currentUser ? <ProfilePage user={currentUser} /> : <Navigate to="/login" />} />
            
            <Route path="/dashboard" element={currentUser?.isAdmin ? <Dashboard promotions={promotions} /> : <Navigate to="/" />} />
            <Route path="/management" element={currentUser?.isAdmin ? <ManagementPage /> : <Navigate to="/" />} />
          </Routes>
        </main>
        
        <footer className="bg-white border-t mt-auto">
           <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
             <p>&copy; 2026 Книга24. Все права защищены.</p>
             <p className="mt-1 text-xs text-gray-400">Дипломный проект</p>
           </div>
        </footer>
      </div>
    </Router>
  );
};

const NavLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
        isActive
          ? 'border-blue-500 text-gray-900'
          : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
      }`}
    >
      {children}
    </Link>
  );
};

export default App;