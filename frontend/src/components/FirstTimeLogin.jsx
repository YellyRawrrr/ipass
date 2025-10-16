import React, { useState } from 'react';
import axios from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// First-time login component for password change

const FirstTimeLogin = ({ userId, userEmail, onComplete }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('password'); // 'password' or 'verification'

  const { login } = useAuth();
  const navigate = useNavigate();



  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    return errors;
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    // Validate current password is provided
    if (!currentPassword) {
      setErrors({ currentPassword: 'Current password is required' });
      setLoading(false);
      return;
    }

    // Validate new password
    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
      setErrors({ password: passwordErrors.join(', ') });
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/change-password/', {
        user_id: userId,
        current_password: currentPassword,
        new_password: newPassword
      });

      if (response.status === 200) {
        if (response.data.requires_verification) {
          toast.success('Password changed successfully! Please check your email for verification code.');
          setStep('verification');
        } else {
          if (response.data.warning) {
            toast.success('Password changed successfully! ' + response.data.warning);
          } else {
            toast.success('Password changed successfully!');
          }
          onComplete();
          navigate('/dashboard');
        }
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.error || 'Failed to change password');
      setErrors({ general: error.response?.data?.error || 'Failed to change password' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    if (!verificationCode) {
      setErrors({ verificationCode: 'Verification code is required' });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/verify-email-code/', {
        user_id: userId,
        code: verificationCode
      });

      if (response.status === 200) {
        toast.success('Email verification successful!');
        onComplete();
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error verifying code:', error);
      toast.error(error.response?.data?.error || 'Failed to verify code');
      setErrors({ general: error.response?.data?.error || 'Failed to verify code' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md border border-gray-200">
        {/* Modal Header */}
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-center">
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-blue-100">
              <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>
          <h2 className="mt-3 text-center text-xl font-semibold text-gray-900">
            {step === 'password' ? 'First Time Login' : 'Email Verification'}
          </h2>
          <p className="mt-1 text-center text-sm text-gray-600">
            {step === 'password' 
              ? 'Please set a new password for your account'
              : 'Please enter the verification code sent to your email'
            }
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {step === 'password' ? (
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter current password"
                />
                {errors.currentPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.currentPassword}</p>
                )}
              </div>

              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter new password"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Confirm new password"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                )}
              </div>

              {errors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {errors.general}
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleVerification} className="space-y-4">
              <div>
                <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-700 mb-1">
                  Verification Code
                </label>
                <input
                  id="verificationCode"
                  name="verificationCode"
                  type="text"
                  required
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-center text-lg tracking-widest"
                  placeholder="Enter 6-digit code"
                  maxLength="6"
                />
                {errors.verificationCode && (
                  <p className="mt-1 text-sm text-red-600">{errors.verificationCode}</p>
                )}
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  We sent a verification code to <strong>{userEmail}</strong>
                </p>
                
              </div>

              {errors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {errors.general}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 rounded-b-xl">
          <button
            onClick={step === 'password' ? handlePasswordChange : handleVerification}
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading 
              ? (step === 'password' ? 'Changing Password...' : 'Verifying...') 
              : (step === 'password' ? 'Change Password' : 'Verify Email')
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default FirstTimeLogin;
