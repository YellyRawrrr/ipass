import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AuthErrorHandler = () => {
  const { user, logout } = useAuth();

  useEffect(() => {
    // Listen for authentication errors
    const handleAuthError = (event) => {
      if (event.detail?.type === 'AUTH_ERROR') {
        toast.error('Session expired. Please log in again.');
        logout();
      }
    };

    // Listen for storage changes (when tokens are cleared)
    const handleStorageChange = (event) => {
      if (event.key === 'access_token' && !event.newValue && user) {
        toast.error('Session expired. Please log in again.');
        logout();
      }
    };

    window.addEventListener('authError', handleAuthError);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('authError', handleAuthError);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [user, logout]);

  return null; // This component doesn't render anything
};

export default AuthErrorHandler;
