// =============================================
// Auth Context - Login/Logout State Management
// =============================================

import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

// Context banao
const AuthContext = createContext(null);

// =============================================
// AUTH PROVIDER COMPONENT
// =============================================
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Pehle loading true

  // =============================================
  // APP LOAD HONE PAR CHECK KARO
  // =============================================
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('udharbook_token');
      const savedUser = localStorage.getItem('udharbook_user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          // Server se fresh data lo
          const response = await authService.getMe();
          setUser(response.user);
          localStorage.setItem('udharbook_user', JSON.stringify(response.user));
        } catch (error) {
          // Token invalid - clear karo
          localStorage.removeItem('udharbook_token');
          localStorage.removeItem('udharbook_user');
          setUser(null);
        }
      }
      
      setLoading(false);
    };

    initAuth();
  }, []);

  // =============================================
  // LOGIN FUNCTION
  // =============================================
  const login = async (email, password) => {
    const response = await authService.login({ email, password });
    
    localStorage.setItem('udharbook_token', response.token);
    localStorage.setItem('udharbook_user', JSON.stringify(response.user));
    setUser(response.user);
    
    return response;
  };

  // =============================================
  // SIGNUP FUNCTION
  // =============================================
  const signup = async (name, email, password, phone) => {
    const response = await authService.signup({ name, email, password, phone });
    
    localStorage.setItem('udharbook_token', response.token);
    localStorage.setItem('udharbook_user', JSON.stringify(response.user));
    setUser(response.user);
    
    return response;
  };

  // =============================================
  // LOGOUT FUNCTION
  // =============================================
  const logout = () => {
    localStorage.removeItem('udharbook_token');
    localStorage.removeItem('udharbook_user');
    setUser(null);
  };

  // =============================================
  // SETTINGS UPDATE
  // =============================================
  const updateUserSettings = async (data) => {
    const response = await authService.updateSettings(data);
    setUser(response.user);
    localStorage.setItem('udharbook_user', JSON.stringify(response.user));
    return response;
  };

  // Context value
  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateUserSettings,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// =============================================
// CUSTOM HOOK - Context use karna aasan karo
// =============================================
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth ko AuthProvider ke andar use karo');
  }
  return context;
};

export default AuthContext;
