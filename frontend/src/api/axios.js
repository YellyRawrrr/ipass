import axios from "axios";
import { canAttemptRefresh, recordRefreshAttempt, resetRefreshAttempts, redirectToLogin, shouldMakeRequest, detectDateChange, hasDateChanged, resetDateChangeFlag, clearAuthData, record401Error, hasTooMany401Errors, reset401Errors } from '../utils/tokenManager';
import { validateTokenWithServer, shouldCheckToken, resetTokenCheck } from '../utils/tokenValidator';

const axiosInstance = axios.create({
  baseURL: "http://localhost:8000/api1",
  withCredentials: true, // Send cookies automatically
  headers: {
    'Content-Type': 'application/json',
  }
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue = [];
let requestCount = 0;

// Global redirect flag
if (typeof window !== 'undefined') {
  window.isRedirecting = false;
  
  // Check for expired tokens on page load
  const accessToken = localStorage.getItem('access_token');
  if (accessToken) {
    try {
      const tokenParts = accessToken.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(atob(tokenParts[1]));
        const now = Math.floor(Date.now() / 1000);
        if (payload.exp && payload.exp < now) {
          console.log('Page load: Token is expired, clearing auth data');
          clearAuthData();
        }
      }
    } catch (error) {
      console.log('Page load: Invalid token format, clearing auth data');
      clearAuthData();
    }
  }
  
  // Note: Removed periodic date change detection to prevent auto-refresh loops
  // Date change detection is now handled in request/response interceptors only
}

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Request interceptor
axiosInstance.interceptors.request.use(
  async (config) => {
    requestCount++;
    console.log(`Making request #${requestCount} to:`, config.url);
    
    // Note: Date change detection removed from request interceptor
    // to prevent false positives during normal usage
    
    
    // If we're already redirecting, cancel all new requests
    if ((typeof window !== 'undefined' && window.isRedirecting) || !shouldMakeRequest()) {
      console.log('Redirect in progress, canceling request to:', config.url);
      return Promise.reject(new Error('Redirect in progress'));
    }
    
    // Additional check: if we have no valid token, don't make any requests except login and refresh
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken && 
        !config.url.includes('/login/') && 
        !config.url.includes('/refresh/') &&
        !config.url.includes('/check-token-validity/') &&
        !config.url.includes('/regions/') &&
        !config.url.includes('/provinces/') &&
        !config.url.includes('/cities/') &&
        !config.url.includes('/barangays/')) {
      console.log('No access token found, canceling request to:', config.url);
      return Promise.reject(new Error('No access token'));
    }
    
    // Allow location endpoints to proceed without further checks
    if (config.url.includes('/regions/') ||
        config.url.includes('/provinces/') ||
        config.url.includes('/cities/') ||
        config.url.includes('/barangays/')) {
      console.log('Location endpoint detected, allowing request:', config.url);
      // Reset redirect flags for location requests
      if (typeof window !== 'undefined') {
        window.isRedirecting = false;
        window.axiosRedirectFlag = false;
      }
      return config;
    }
    
    // Check if we have any stored auth data that might be causing issues
    const hasStoredTokens = localStorage.getItem('access_token') || localStorage.getItem('refresh_token');
    if (hasStoredTokens && (typeof window !== 'undefined' && window.axiosRedirectFlag)) {
      console.log('Redirect flag set with stored tokens, clearing auth data');
      clearAuthData();
      redirectToLogin();
      return Promise.reject(new Error('Redirect flag with stored tokens'));
    }
    
    // Skip token validation for certain endpoints to prevent loops
    if (!config.url.includes('/check-token-validity/') && 
        !config.url.includes('/login/') && 
        !config.url.includes('/refresh/') &&
        !config.url.includes('/regions/') &&
        !config.url.includes('/provinces/') &&
        !config.url.includes('/cities/') &&
        !config.url.includes('/barangays/')) {
      
      // Only check if we have a token, but don't block expired tokens
      // Let the response interceptor handle 401 errors and refresh tokens
      const accessToken = localStorage.getItem('access_token');
      if (!accessToken) {
        // No token at all - block the request
        console.log('Request blocked: No access token available');
        return Promise.reject(new Error('No access token - request blocked'));
      }
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status, response.config.url);
    // Reset 401 error counter on successful response
    reset401Errors();
    return response;
  },
  async (error) => {
    console.error('Response error:', error.response?.status, error.response?.data);
    console.log('Redirect flag status:', typeof window !== 'undefined' ? window.axiosRedirectFlag : 'undefined');
    
    // Check for date changes only on 401 errors to avoid false positives
    if (error.response?.status === 401) {
      detectDateChange();
      
      // If date changed, handle it gracefully
      if (hasDateChanged()) {
        console.log('Date change detected, clearing auth data and redirecting to login');
        resetDateChangeFlag();
        clearAuthData();
        redirectToLogin();
        return Promise.reject(error);
      }
    }
    
    // If we're already redirecting, reject all errors immediately
    if ((typeof window !== 'undefined' && window.isRedirecting) || !shouldMakeRequest()) {
      console.log('Already redirecting, rejecting error immediately');
      return Promise.reject(error);
    }
    
    const originalRequest = error.config;
    
    // Handle 401 errors (token expired) - Try refresh first
    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log('401 error detected - attempting token refresh');
      
      // Record the 401 error
      const errorCount = record401Error();
      
      // Check if we can attempt refresh
      if (!canAttemptRefresh()) {
        console.log('Too many refresh attempts, redirecting to login');
        clearAuthData();
        redirectToLogin();
        return Promise.reject(error);
      }
      
      originalRequest._retry = true;
      isRefreshing = true;
      recordRefreshAttempt();
      
      try {
        // Try to refresh the token
        const refreshResponse = await axios.post('http://localhost:8000/api1/refresh/', {}, {
          withCredentials: true
        });
        
        if (refreshResponse.status === 200) {
          // Reset refresh attempts on successful refresh
          resetRefreshAttempts();
          
          // Extract new tokens from response
          const newAccessToken = refreshResponse.data.access;
          const newRefreshToken = refreshResponse.data.refresh;
          
          if (newAccessToken) {
            localStorage.setItem('access_token', newAccessToken);
            console.log('Access token refreshed successfully');
          }
          if (newRefreshToken) {
            localStorage.setItem('refresh_token', newRefreshToken);
            console.log('Refresh token updated successfully');
          }
          
          processQueue(null, newAccessToken);
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        
        // Check if refresh token is also expired (403 Forbidden)
        if (refreshError.response?.status === 403) {
          console.log('Refresh token expired, redirecting to login');
          processQueue(refreshError, null);
          clearAuthData();
          redirectToLogin();
          return Promise.reject(refreshError);
        }
        
        // For other refresh errors, still process the queue but don't redirect yet
        processQueue(refreshError, null);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    return Promise.reject(error);
  }
);

// Expose axios instance globally for flag management
if (typeof window !== 'undefined') {
  window.axiosInstance = axiosInstance;
  // Add a method to completely disable the instance
  window.axiosInstance.disable = () => {
    window.isRedirecting = true;
    window.axiosRedirectFlag = true;
  };
  window.axiosInstance.enable = () => {
    window.isRedirecting = false;
    window.axiosRedirectFlag = false;
  };
}

export default axiosInstance;