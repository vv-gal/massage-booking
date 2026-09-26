// auth.js
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  return !!token && !!userId; // Проверяем оба значения
};

export const getCurrentUser = () => {
  return {
    token: localStorage.getItem('token'),
    userId: localStorage.getItem('userId'),
    role: localStorage.getItem('role') // Если у вас есть роли
  };
};

export const logOut = (navigate) => {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('role');
  if (navigate) navigate('/login'); // Опционально: перенаправление
};

export const saveAuthData = (data) => {
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('userId', data.user_id);
  if (data.role) localStorage.setItem('role', data.role);
};