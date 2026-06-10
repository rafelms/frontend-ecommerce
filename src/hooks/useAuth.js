import { create } from 'zustand';

// Função utilitária para inicializar o estado a partir do localStorage
const getUserFromStorage = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

const useAuth = create((set) => {
  const initialUser = getUserFromStorage();

  return {
    user: initialUser,
    isAuthenticated: !!initialUser,
    isAdmin: initialUser?.role === 'ADMIN',
    loading: false,

    login: (data) => {
      // data: { accessToken, refreshToken, userId, name, email, role }
      localStorage.setItem('accessToken', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      
      const userData = {
        userId: data.userId,
        name: data.name,
        email: data.email,
        role: data.role,
      };
      
      localStorage.setItem('user', JSON.stringify(userData));

      set({
        user: userData,
        isAuthenticated: true,
        isAdmin: userData.role === 'ADMIN',
      });
    },

    logout: () => {
      localStorage.clear();
      set({
        user: null,
        isAuthenticated: false,
        isAdmin: false,
      });
      // O redirecionamento pode ser feito chamando window.location na chamada ou aqui
      window.location.href = '/login';
    },
  };
});

export default useAuth;
