const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", body, token, params } = {}) {
  let url = `${API_URL}${path}`;
  if (params) {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))
    ).toString();
    if (query) url += `?${query}`;
  }

  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.message || data.errors?.[0]?.msg || "Request failed";
    throw new Error(message);
  }
  return data;
}

export const api = {
  // auth
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: (token) => request("/auth/me", { token }),

  // books
  getBooks: (params) => request("/books", { params }),
  getGenres: () => request("/books/meta/genres"),
  getBook: (id) => request(`/books/${id}`),
  createBook: (payload, token) => request("/books", { method: "POST", body: payload, token }),
  updateBook: (id, payload, token) =>
    request(`/books/${id}`, { method: "PUT", body: payload, token }),
  deleteBook: (id, token) => request(`/books/${id}`, { method: "DELETE", token }),

  // reviews
  getReviews: (bookId) => request(`/reviews/book/${bookId}`),
  addReview: (bookId, payload, token) =>
    request(`/reviews/book/${bookId}`, { method: "POST", body: payload, token }),
  deleteReview: (id, token) => request(`/reviews/${id}`, { method: "DELETE", token }),

  // orders
  placeOrder: (payload, token) => request("/orders", { method: "POST", body: payload, token }),
  myOrders: (token) => request("/orders/my", { token }),
  allOrders: (token) => request("/orders", { token }),
  updateOrderStatus: (id, status, token) =>
    request(`/orders/${id}/status`, { method: "PUT", body: { status }, token }),

  // admin
  adminStats: (token) => request("/admin/stats", { token }),
  adminUsers: (token) => request("/admin/users", { token }),
  setUserRole: (id, role, token) =>
    request(`/admin/users/${id}/role`, { method: "PUT", body: { role }, token }),
};
