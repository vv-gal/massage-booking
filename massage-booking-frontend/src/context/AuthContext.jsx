import { create } from "zustand";

// Храним данные пользователя (JWT, роль)
export const useAuth = create((set) => ({
  user: JSON.parse(localStorage.getItem("user")) || null,
  login: (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    set({ user: userData });
  },
  logout: () => {
    localStorage.removeItem("user");
    set({ user: null });
  },
}));
