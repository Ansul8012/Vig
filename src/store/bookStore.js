import { create } from 'zustand';
import { booksAPI } from '@/lib/api';

const useBookStore = create((set, get) => ({
  books: [],
  isLoading: false,
  error: null,

  fetchBooks: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await booksAPI.getAll();
      set({ books: data?.books || data || [], isLoading: false });
    } catch (err) {
      set({ error: err?.response?.data?.message || err.message, isLoading: false });
    }
  },

  getBookById: (id) => get().books.find((b) => (b._id || b.id) === id),

  getCategories: () => Array.from(new Set(get().books.map((b) => b.category))),

  searchBooks: async (query) => {
    try {
      const { data } = await booksAPI.search(query);
      return data?.books || data || [];
    } catch {
      return [];
    }
  },

  addBook: async (bookData) => {
    const { data } = await booksAPI.create(bookData);
    const book = data?.book || data;
    set((s) => ({ books: [...s.books, book] }));
    return book;
  },

  updateBook: async (bookId, updates) => {
    const { data } = await booksAPI.update(bookId, updates);
    const book = data?.book || data;
    set((s) => ({ books: s.books.map((b) => ((b._id || b.id) === bookId ? { ...b, ...book } : b)) }));
    return book;
  },

  deleteBook: async (bookId) => {
    await booksAPI.remove(bookId);
    set((s) => ({ books: s.books.filter((b) => (b._id || b.id) !== bookId) }));
  },
}));

export default useBookStore;
