import React, { useState } from 'react';
import { Book, Author, Publisher } from '../types';
import { Button, Input, Badge } from '../components/UI';
import { Search, ShoppingCart, Calendar } from 'lucide-react';

interface MarketplaceProps {
  books: Book[];
  authors: Author[];
  publishers: Publisher[];
  onAddToCart: (bookId: number) => void;
  isAdmin?: boolean;
}

const Marketplace: React.FC<MarketplaceProps> = ({ books, authors, publishers, onAddToCart, isAdmin }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPublisher, setFilterPublisher] = useState<string>('');

  const getAuthorName = (ids: number[]) => {
    return ids.map(id => authors.find(a => a.author_id === id)?.name).join(', ');
  };

  const getPublisherName = (id: number) => publishers.find(p => p.publisher_id === id)?.name || 'Неизвестно';

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          getAuthorName(book.author_ids).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPublisher = filterPublisher ? book.publisher_id.toString() === filterPublisher : true;
    return matchesSearch && matchesPublisher;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-lg shadow">
        <div className="relative w-full md:w-1/2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <Input 
            placeholder="Поиск по названию или автору..." 
            className="pl-10" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            value={filterPublisher}
            onChange={(e) => setFilterPublisher(e.target.value)}
          >
            <option value="">Все издательства</option>
            {publishers.map(p => (
              <option key={p.publisher_id} value={p.publisher_id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredBooks.map(book => (
          <div key={book.book_id} className="bg-white flex flex-col rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-64 bg-gray-200 w-full relative">
               <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover" />
               {book.quantity_in_stock === 0 && (
                 <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                   <span className="text-white font-bold text-lg uppercase border-2 border-white px-4 py-1">Нет в наличии</span>
                 </div>
               )}
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex justify-between items-start">
                 <Badge color="bg-blue-100 text-blue-800">{getPublisherName(book.publisher_id)}</Badge>
                 <span className="text-xs text-gray-500">{book.publication_year}</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-gray-900 leading-tight">{book.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{getAuthorName(book.author_ids)}</p>
              
              <div className="mt-auto pt-4 flex items-center justify-between">
                <span className="text-xl font-bold text-gray-900">${book.price}</span>
                <Button 
                  onClick={() => onAddToCart(book.book_id)}
                  disabled={book.quantity_in_stock === 0}
                  className={book.quantity_in_stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}
                >
                  <ShoppingCart className="h-4 w-4 inline mr-2" />
                  {book.quantity_in_stock > 0 ? 'В корзину' : 'Предзаказ'}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {filteredBooks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Книги не найдены.</p>
        </div>
      )}
    </div>
  );
};

export default Marketplace;