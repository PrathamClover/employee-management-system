import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      
      if (storedToken) {
        // Set axios default header
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        
        // Validate token with backend
        try {
          const response = await axios.post('http://localhost:8080/api/auth/validate', {}, {
            headers: { 'Authorization': `Bearer ${storedToken}` }
          });
          
          if (response.data.valid) {
            const storedRole = localStorage.getItem('role');
            const role = response.data.role || storedRole;
            if (role) {
              localStorage.setItem('role', role);
            }
            setToken(storedToken);
            setUser({ 
              username: response.data.username,
              role
            });
          } else {
            clearAuthData();
          }
        } catch (error) {
          console.error('Token validation failed:', error);
          clearAuthData();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const clearAuthData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const login = async (username, password) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username,
        password
      });
      
      const { token: newToken, username: userFromResponse, role, success, message } = response.data;
      
      if (success) {
        localStorage.setItem('token', newToken);
        localStorage.setItem('username', userFromResponse);
        if (role) {
          localStorage.setItem('role', role);
        }
        setToken(newToken);
        setUser({ username: userFromResponse, role });
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        return { success: true };
      } else {
        return { 
          success: false, 
          error: message || 'Login failed' 
        };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Login failed';
      return { 
        success: false, 
        error: errorMessage
      };
    }
  };

  const register = async (username, email, password, employeeName) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/register', {
        username,
        email,
        password
      });
      
      if (response.data.success) {
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Registration failed' 
        };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Registration failed';
      return { 
        success: false, 
        error: errorMessage
      };
    }
  };

  const sendResetPasswordEmail = async (email) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/forgot-password', {
        email
      });
      return { 
        success: true, 
        data: response.data 
      };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to send reset email' 
      };
    }
  };

  const resetPassword = async (email, token, newPassword) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/reset-password', {
        email,
        token,
        newPassword
      });
      return { 
        success: true, 
        data: response.data 
      };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to reset password' 
      };
    }
  };

  const logout = () => {
    clearAuthData();
  };

  const value = {
    user, 
    token, 
    login, 
    register, 
    logout,
    loading,
    sendResetPasswordEmail,
    resetPassword 
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
