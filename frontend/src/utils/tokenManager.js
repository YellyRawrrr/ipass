// tokenManager.js
// Token management utilities for authentication and session handling
export const TOKEN_REFRESH_ATTEMPTS = 3;
export const REFRESH_COOLDOWN = 1000; // 1 second
export const DATE_CHANGE_THRESHOLD = 86400000; // 24 hours - only detect actual date changes

let refreshAttempts = 0;
let lastRefreshAttempt = 0;
let lastKnownTime = Date.now();
let dateChangeDetected = false;
let consecutive401Errors = 0;

export const detectDateChange = () => {
  /**Detect if system date has changed (handles timezone changes, system clock adjustments)*/
  const now = Date.now();
  const timeDiff = now - lastKnownTime;
  
  // Only detect actual date changes - time going backwards or jumping more than 24 hours
  // This prevents false positives from normal usage patterns
  if (timeDiff < -60000 || timeDiff > DATE_CHANGE_THRESHOLD) {
    console.log('Date change detected! Time difference:', timeDiff, 'ms');
    dateChangeDetected = true;
    lastKnownTime = now;
    return true;
  }
  
  lastKnownTime = now;
  return false;
};

export const hasDateChanged = () => {
  return dateChangeDetected;
};

export const resetDateChangeFlag = () => {
  dateChangeDetected = false;
};

export const canAttemptRefresh = () => {
  const now = Date.now();
  
  // If date changed, reset refresh attempts
  if (detectDateChange()) {
    console.log('Date change detected, resetting refresh attempts');
    refreshAttempts = 0;
    lastRefreshAttempt = 0;
  }
  
  if (now - lastRefreshAttempt < REFRESH_COOLDOWN) {
    return false;
  }
  return refreshAttempts < TOKEN_REFRESH_ATTEMPTS;
};

export const recordRefreshAttempt = () => {
  refreshAttempts++;
  lastRefreshAttempt = Date.now();
};

export const resetRefreshAttempts = () => {
  refreshAttempts = 0;
  lastRefreshAttempt = 0;
  consecutive401Errors = 0;
};

export const record401Error = () => {
  consecutive401Errors++;
  console.log('Consecutive 401 errors:', consecutive401Errors);
  return consecutive401Errors;
};

export const reset401Errors = () => {
  consecutive401Errors = 0;
};

export const hasTooMany401Errors = () => {
  return consecutive401Errors >= 3;
};

export const clearAuthData = () => {
  // Clear any stored authentication data
  localStorage.removeItem('user_level');
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  
  // Clear any cookies by setting them to expire
  document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  
  // Reset all flags and counters
  refreshAttempts = 0;
  lastRefreshAttempt = 0;
  lastKnownTime = Date.now();
  dateChangeDetected = false;
  consecutive401Errors = 0;
  
  // Reset token validator
  if (typeof window !== 'undefined') {
    import('./tokenValidator').then(({ resetTokenCheck }) => {
      resetTokenCheck();
    });
  }
  
  // Set redirect flags to block all future requests
  if (typeof window !== 'undefined') {
    window.axiosRedirectFlag = true;
    window.isRedirecting = true;
    // Disable the axios instance to prevent any more requests
    if (window.axiosInstance && window.axiosInstance.disable) {
      window.axiosInstance.disable();
    }
  }
};

export const redirectToLogin = () => {
  clearAuthData();
  if (typeof window !== 'undefined') {
    window.axiosRedirectFlag = true;
    window.location.href = '/login';
  }
};

export const resetRedirectFlag = () => {
  if (typeof window !== 'undefined') {
    window.axiosRedirectFlag = false;
    window.isRedirecting = false;
    // Also enable the axios instance if it exists
    if (window.axiosInstance && window.axiosInstance.enable) {
      window.axiosInstance.enable();
    }
  }
};

export const shouldMakeRequest = () => {
  if (typeof window === 'undefined') {
    return true;
  }
  
  // If redirect flag is set, don't make requests
  if (window.axiosRedirectFlag) {
    return false;
  }
  
  // If we're redirecting, don't make requests
  if (window.isRedirecting) {
    return false;
  }
  
  // Don't check token expiry here - let the response interceptor handle 401 errors
  // This prevents blocking requests that could be refreshed automatically
  
  return true;
};
