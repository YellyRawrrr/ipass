import { createContext, useContext, useState, useEffect } from 'react';
import axios from '../api/axios';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { resetRedirectFlag } from '../utils/tokenManager';

// Note: Removed getCookie function since tokens are now returned in response body

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [firstTimeLoginData, setFirstTimeLoginData] = useState(null);
  const navigate = useNavigate();

  
  const fetchUser = async () => {
    try {
      const res = await axios.get('/user-info/');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch user info:', err);
      return null;
    }
  };

  
  const checkAuth = async () => {
    // Don't check auth if we're in first-time login flow
    if (showPasswordChange) {
      setLoading(false);
      return;
    }
    
    // Check if we have tokens in localStorage
    const accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');
    
    console.log('CheckAuth: Access token from localStorage:', accessToken ? 'Found' : 'Not found');
    console.log('CheckAuth: Refresh token from localStorage:', refreshToken ? 'Found' : 'Not found');
    
    try {
      const res = await axios.get('/protected/');
      console.log('Provider: ' + res.data.authenticated);

      const userInfo = await fetchUser();
      setUser(userInfo);
      // Store user role in localStorage for easy access
      if (userInfo && userInfo.user_level) {
        localStorage.setItem('user_level', userInfo.user_level);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      // If it's a 401, the axios interceptor will handle token refresh
      // If refresh also fails, user will be redirected to login
      if (err.response?.status === 401) {
        setUser(null);
        // Clear any stored user data
        localStorage.removeItem('user_level');
      }
    } finally {
      setLoading(false);
    }
  };

const login = async (email, password) => {
  try {
    // Reset redirect flag on login attempt
    resetRedirectFlag();
    
    const response = await axios.post('/login/', { email, password });
    
    // Extract tokens from response body and store in localStorage
    const accessToken = response.data.access_token;
    const refreshToken = response.data.refresh_token;
    
    console.log('Login: Access token from response:', accessToken ? 'Found' : 'Not found');
    console.log('Login: Refresh token from response:', refreshToken ? 'Found' : 'Not found');
    
    if (accessToken) {
      localStorage.setItem('access_token', accessToken);
      console.log('Login: Stored access token in localStorage');
    }
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
      console.log('Login: Stored refresh token in localStorage');
    }
    
    // Check if password change is required
    if (response.data.must_change_password) {
      // First, set the user data and redirect to dashboard
      const userInfo = await fetchUser();
      setUser(userInfo);
      // Store user role in localStorage for easy access
      if (userInfo && userInfo.user_level) {
        localStorage.setItem('user_level', userInfo.user_level);
      }
      
      // Then set up the first-time login modal
      setFirstTimeLoginData({
        userId: response.data.user_id,
        userEmail: email
      });
      setShowPasswordChange(true);
      
      // Redirect to appropriate dashboard based on user level
      if (userInfo.user_level === 'admin') {
        navigate('/admin-dashboard');
      } else if (userInfo.user_level === 'director') {
        navigate('/director-dashboard');
      } else if (userInfo.user_level === 'head') {
        navigate('/head-dashboard');
      } else if (userInfo.user_level === 'employee') {
        navigate('/employee-dashboard');
      } else if (userInfo.user_level === 'bookkeeper') {
        navigate('/bookkeeper-dashboard');
      } else if (userInfo.user_level === 'accountant') {
        navigate('/accountant-dashboard');
      } else {
        navigate('/dashboard');
      }
      
      setLoading(false);
      return; // Don't proceed with normal login flow
    }
    
    await checkAuth();
    // After checkAuth, user state is updated
    const userInfo = await fetchUser();
    setUser(userInfo);
    // Store user role in localStorage for easy access
    if (userInfo && userInfo.user_level) {
      localStorage.setItem('user_level', userInfo.user_level);
    }

    // Redirect based on user_level
    if (userInfo.user_level === 'admin') {
      navigate('/admin-dashboard');
    } else if (userInfo.user_level === 'director') {
      navigate('/director-dashboard'); // or another route for heads/directors
    }else if (userInfo.user_level === 'head') {
      navigate('/head-dashboard'); // or another route for heads/directors
    } else if (userInfo.user_level === 'employee') {
      navigate('/employee-dashboard'); // or another route for employees
    } else if (userInfo.user_level === 'bookkeeper') {
      navigate('/bookkeeper-dashboard');
    } else if (userInfo.user_level === 'accountant') {
      navigate('/accountant-dashboard');
    }else {
      navigate('/dashboard'); // fallback
    }
  } catch (err) {
    toast.error('Login failed');
  }
};

  
  const logout = async () => {
    try {
      await axios.post('/logout/');
    } catch (err) {
      console.error('Logout error:', err);
    }
    
    // Clear all auth data
    setUser(null);
    setShowPasswordChange(false);
    setFirstTimeLoginData(null);
    
    // Clear localStorage and cookies
    localStorage.removeItem('user_level');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    
    // Clear cookies
    document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    
    navigate('/login');
  };

  const handleFirstTimeLoginComplete = async () => {
    setShowPasswordChange(false);
    setFirstTimeLoginData(null);
    // Re-authenticate user after email verification
    await checkAuth();
    const userInfo = await fetchUser();
    setUser(userInfo);
    // Store user role in localStorage for easy access
    if (userInfo && userInfo.user_level) {
      localStorage.setItem('user_level', userInfo.user_level);
    }
    
    // Redirect based on user_level
    if (userInfo.user_level === 'admin') {
      navigate('/admin-dashboard');
    } else if (userInfo.user_level === 'director') {
      navigate('/director-dashboard');
    } else if (userInfo.user_level === 'head') {
      navigate('/head-dashboard');
    } else if (userInfo.user_level === 'employee') {
      navigate('/employee-dashboard');
    } else if (userInfo.user_level === 'bookkeeper') {
      navigate('/bookkeeper-dashboard');
    } else if (userInfo.user_level === 'accountant') {
      navigate('/accountant-dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  useEffect(() => {
    // Check for expired tokens before checking auth
    const accessToken = localStorage.getItem('access_token');
    if (accessToken) {
      try {
        const tokenParts = accessToken.split('.');
        if (tokenParts.length === 3) {
          const payload = JSON.parse(atob(tokenParts[1]));
          const now = Math.floor(Date.now() / 1000);
          if (payload.exp && payload.exp < now) {
            console.log('AuthContext: Token is expired, clearing auth data');
            localStorage.removeItem('user_level');
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            document.cookie = 'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            setUser(null);
            return;
          }
        }
      } catch (error) {
        console.log('AuthContext: Invalid token format, clearing auth data');
        localStorage.removeItem('user_level');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        document.cookie = 'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        setUser(null);
        return;
      }
    }
    
    // Only check auth if we have a valid token
    if (accessToken) {
      checkAuth();
    } else {
      // No token, set loading to false immediately
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      loading, 
      showPasswordChange, 
      setShowPasswordChange,
      firstTimeLoginData,
      handleFirstTimeLoginComplete 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
