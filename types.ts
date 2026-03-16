export interface Author {
  author_id: number;
  name: string;
  biography: string;
}

export interface Publisher {
  publisher_id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
}

export interface Book {
  book_id: number;
  isbn: string;
  title: string;
  publisher_id: number;
  author_ids: number[]; // Simplified for frontend (many-to-many)
  publication_year: number;
  price: number;
  quantity_in_stock: number;
  reserved_quantity: number;
  description: string;
  cover_image_url: string;
}

export interface Customer {
  customer_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  registration_date: string;
  last_login: string;
  is_active: boolean;
  isAdmin: boolean; // Added for role simulation
}

export interface Promotion {
  promotion_id: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  code_word: string;
  min_purchase_amount: number;
  is_active: boolean;
}

export interface OrderItem {
  book_id: number;
  quantity: number;
  unit_price: number;
}

export interface Order {
  order_id: number;
  customer_id: number;
  order_date: string;
  order_type: 'sale' | 'reservation' | 'preorder';
  status: 'pending' | 'completed' | 'cancelled' | 'reserved';
  total_amount: number;
  net_amount: number;
  items: OrderItem[];
}

export interface Invoice {
  invoice_id: number;
  order_id: number;
  invoice_number: string;
  invoice_date: string;
  total_amount: number;
}

// Chart Data Types
export interface SalesData {
  date: string;
  amount: number;
}

export interface ActivityData {
  name: string;
  purchases: number;
  reservations: number;
}