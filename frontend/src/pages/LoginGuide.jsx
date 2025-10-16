import React from 'react';
import { FaUser, FaLock } from 'react-icons/fa';
import LoginStep1Image from './Help/Help Image/LoginStep1.png';

const LoginGuide = () => {

  const steps = [
    {
      id: 1,
      title: "Navigate to the login page and enter your email and password",
      description: "",
      icon: <FaUser className="text-blue-600" size={20} />,
      details: [],
      image: LoginStep1Image,
      note: "NOTE: Always remember your password. DO NOT tell your password to anyone."
    },
    {
      id: 2,
      title: "Click Login to access your account",
      description: "",
      icon: <FaLock className="text-blue-600" size={20} />,
      details: []
    }
  ];


  return (
    <div className="min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-2xl font-light text-gray-900 mb-2">How to Login</h1>
            <p className="text-gray-500 text-sm">Simple steps to access your account</p>
          </div>

          {/* Steps */}
          <div className="space-y-6">
            {steps.map((step, index) => (
              <div key={step.id} className="border-b border-gray-100 pb-6 last:border-b-0">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    {step.id}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{step.title}</h3>
                    {step.image && (
                      <div className="mb-4">
                        <img 
                          src={step.image} 
                          alt={`Step ${step.id} illustration`}
                          className="w-full max-w-lg rounded border border-gray-200"
                        />
                        {step.note && (
                          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded text-sm">
                            <p className="text-amber-800 font-medium">
                              {step.note}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                    {step.details.length > 0 && (
                      <ul className="space-y-1">
                        {step.details.map((detail, detailIndex) => (
                          <li key={detailIndex} className="flex items-start text-sm text-gray-600">
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                            {detail}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* First Time Login Section */}
          <div className="mt-16">
            <h2 className="text-xl font-medium text-gray-900 mb-8 text-center">First Time Login</h2>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">1</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">Navigate to the login page and enter your email, and the default password is 'ncipregion1.'</h4>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/LoginStep1.png" 
                      alt="Login page interface" 
                      className="w-full max-w-lg rounded border border-gray-200"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">2</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">For first time Login, you need to put your current password and then create a new password:</h4>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/Step2FirstTime.png" 
                      alt="First time login password change interface" 
                      className="w-full max-w-lg rounded border border-gray-200"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">3</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">Click Change Password.</h4>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/Step3FirstTime.png" 
                      alt="Click Change Password button interface" 
                      className="w-full max-w-lg rounded border border-gray-200"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">4</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">After changing the password, it will send a 6-digit code to your email.</h4>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/Step4Fiirsttime.png" 
                      alt="Email verification code interface" 
                      className="w-full max-w-lg rounded border border-gray-200"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">5</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">Put the 6-digit code that is sent to your email and click "verify email."</h4>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/Step5First.png" 
                      alt="Enter verification code and verify email interface" 
                      className="w-full max-w-lg rounded border border-gray-200"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">6</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">After that, you will be directed to your dashboard.</h4>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/step6first.png" 
                      alt="Employee dashboard interface" 
                      className="w-full max-w-lg rounded border border-gray-200"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
  );
};

export default LoginGuide;
