import { Author, Book, Customer, Order, Publisher, Promotion } from './types';

export const INITIAL_AUTHORS: Author[] = [
  { author_id: 1, name: 'Фёдор Достоевский', biography: 'Русский писатель, мыслитель, философ и публицист.' },
  { author_id: 2, name: 'Дж. К. Роулинг', biography: 'Британская писательница.' },
  { author_id: 3, name: 'Айзек Азимов', biography: 'Мастер научной фантастики.' },
];

export const INITIAL_PUBLISHERS: Publisher[] = [
  { publisher_id: 1, name: 'Penguin Classics', address: 'London, UK', phone: '123-456', email: 'contact@penguin.com', website: 'penguin.com' },
  { publisher_id: 2, name: 'O\'Reilly Media', address: 'CA, USA', phone: '987-654', email: 'help@oreilly.com', website: 'oreilly.com' },
];

export const INITIAL_BOOKS: Book[] = [
  {
    book_id: 1,
    isbn: '978-0140449136',
    title: 'Преступление и наказание',
    publisher_id: 1,
    author_ids: [1],
    publication_year: 1866,
    price: 15.99,
    quantity_in_stock: 12,
    reserved_quantity: 0,
    description: 'Психологическая драма о преступлении и искуплении.',
    cover_image_url: 'https://picsum.photos/200/300?random=1'
  },
  {
    book_id: 2,
    isbn: '978-0747532743',
    title: 'Гарри Поттер и философский камень',
    publisher_id: 2, // Mock link
    author_ids: [2],
    publication_year: 1997,
    price: 24.50,
    quantity_in_stock: 5,
    reserved_quantity: 2,
    description: 'Путешествие юного волшебника.',
    cover_image_url: 'https://picsum.photos/200/300?random=2'
  },
  {
    book_id: 3,
    isbn: '978-0553293357',
    title: 'Основание',
    publisher_id: 2,
    author_ids: [3],
    publication_year: 1951,
    price: 18.00,
    quantity_in_stock: 20,
    reserved_quantity: 0,
    description: 'Падение галактической империи.',
    cover_image_url: 'https://picsum.photos/200/300?random=3'
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    customer_id: 1,
    first_name: 'Админ',
    last_name: 'Пользователь',
    email: 'admin@bookcity.com',
    phone: '000-000',
    registration_date: '2023-01-01T00:00:00Z',
    last_login: new Date().toISOString(),
    is_active: true,
    isAdmin: true
  },
  {
    customer_id: 2,
    first_name: 'Иван',
    last_name: 'Иванов',
    email: 'ivan@example.com',
    phone: '555-0199',
    registration_date: '2023-05-15T10:00:00Z',
    last_login: '2023-10-25T14:30:00Z',
    is_active: true,
    isAdmin: false
  }
];

export const INITIAL_PROMOTIONS: Promotion[] = [
  {
    promotion_id: 1,
    name: 'Летняя распродажа',
    description: 'Готовьтесь к пляжному сезону!',
    start_date: '2023-06-01',
    end_date: '2023-08-31',
    discount_type: 'percentage',
    discount_value: 15,
    code_word: 'SUMMER15',
    min_purchase_amount: 50,
    is_active: false
  },
  {
    promotion_id: 2,
    name: 'Бонус новичка',
    description: 'Добро пожаловать на борт.',
    start_date: '2023-01-01',
    end_date: '2025-12-31',
    discount_type: 'fixed',
    discount_value: 10,
    code_word: 'WELCOME',
    min_purchase_amount: 30,
    is_active: true
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    order_id: 1001,
    customer_id: 2,
    order_date: '2023-10-20T10:00:00Z',
    order_type: 'sale',
    status: 'completed',
    total_amount: 49.00,
    net_amount: 49.00,
    items: [
      { book_id: 2, quantity: 2, unit_price: 24.50 }
    ]
  },
  {
    order_id: 1002,
    customer_id: 2,
    order_date: '2023-10-22T15:30:00Z',
    order_type: 'reservation',
    status: 'reserved',
    total_amount: 15.99,
    net_amount: 15.99,
    items: [
      { book_id: 1, quantity: 1, unit_price: 15.99 }
    ]
  }
];