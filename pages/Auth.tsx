import React, { useState } from 'react';
import { Button, Input, Label } from '../components/UI';
import { useNavigate } from 'react-router-dom';

interface AuthProps {
  onLogin: (user: any) => void;
}

export const LoginPage: React.FC<AuthProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data);
        navigate('/');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Ошибка сети');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Вход в систему</h2>
      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><Label>Email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        <div><Label>Пароль</Label><Input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
        <Button type="submit" className="w-full">Войти</Button>
      </form>
      <div className="mt-4 text-center">
        <button onClick={() => navigate('/register')} className="text-blue-600 hover:underline">Нет аккаунта? Зарегистрироваться</button>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        alert('Регистрация успешна! Теперь войдите.');
        navigate('/login');
      } else {
        alert('Ошибка регистрации');
      }
    } catch (err) { alert('Ошибка сети'); }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Регистрация</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><Label>Имя</Label><Input onChange={e => setFormData({...formData, first_name: e.target.value})} required /></div>
        <div><Label>Фамилия</Label><Input onChange={e => setFormData({...formData, last_name: e.target.value})} required /></div>
        <div><Label>Email</Label><Input type="email" onChange={e => setFormData({...formData, email: e.target.value})} required /></div>
        <div><Label>Телефон</Label><Input onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
        <div><Label>Пароль</Label><Input type="password" onChange={e => setFormData({...formData, password: e.target.value})} required /></div>
        <Button type="submit" className="w-full">Создать аккаунт</Button>
      </form>
      <div className="mt-4 text-center">
        <button onClick={() => navigate('/login')} className="text-blue-600 hover:underline">Уже есть аккаунт? Войти</button>
      </div>
    </div>
  );
};