// tokenValidator.js
// Token validation utilities for handling date changes and server-side validation
import axios from '../api/axios';

let lastTokenCheck = 0;
const TOKEN_CHECK_INTERVAL = 60000; // Check every minute
let tokenValidationPromise = null;

export const validateTokenWithServer = async () => {
  /**Validate token with server to ensure it's still valid*/
  // Prevent multiple simultaneous checks
  if (tokenValidationPromise) {
    return tokenValidationPromise;
  }

  tokenValidationPromise = (async () => {
    try {
      const response = await axios.get('/check-token-validity/');
      lastTokenCheck = Date.now();
      
      if (response.data.valid) {
        console.log('Token validation successful:', response.data);
        return { valid: true, serverTime: response.data.server_time };
      } else {
        console.log('Token validation failed:', response.data);
        return { valid: false, error: response.data.message };
      }
    } catch (error) {
      console.error('Token validation error:', error);
      lastTokenCheck = Date.now();
      return { 
        valid: false, 
        error: error.response?.data?.error || 'Token validation failed' 
      };
    } finally {
      tokenValidationPromise = null;
    }
  })();

  return tokenValidationPromise;
};

export const shouldCheckToken = () => {
  const now = Date.now();
  return (now - lastTokenCheck) > TOKEN_CHECK_INTERVAL;
};

export const resetTokenCheck = () => {
  lastTokenCheck = 0;
  tokenValidationPromise = null;
};
