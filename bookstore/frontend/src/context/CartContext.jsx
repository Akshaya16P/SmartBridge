import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const raw = localStorage.getItem("bs_cart");
    return raw ? JSON.parse(raw) : [];
  });

  useEffect(() => {
    localStorage.setItem("bs_cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (book, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.bookId === book._id);
      if (existing) {
        return prev.map((i) =>
          i.bookId === book._id
            ? { ...i, quantity: Math.min(i.quantity + quantity, book.stock) }
            : i
        );
      }
      return [
        ...prev,
        {
          bookId: book._id,
          title: book.title,
          author: book.author,
          price: book.price,
          stock: book.stock,
          coverImage: book.coverImage,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (bookId, quantity) => {
    setItems((prev) =>
      prev
        .map((i) => (i.bookId === bookId ? { ...i, quantity: Math.max(1, quantity) } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (bookId) => {
    setItems((prev) => prev.filter((i) => i.bookId !== bookId));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, total, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
