import React from 'react';

const TravelApprovalGuide = () => {
  return (
    <div className="min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-2xl font-light text-gray-900 mb-2">Travel Approval Guide</h1>
          </div>

          {/* Travel Approval Section */}
          <div className="mb-8">
            <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Travel Approval</h2>
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Under actions, click the view button.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/1aprov.png" 
                        alt="Step 1 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">After checking the form, click the approve or reject button.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/2aprov.png" 
                        alt="Step 2 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    Option 1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">If approved, click Open Travel PDF and attach the signature, and after that, upload it on the signature and click approve.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/3aprov.png" 
                        alt="Option 1 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6 last:border-b-0">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    Option 2
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">If Reject, enter a rejection comment and click Reject.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/4approv.png" 
                        alt="Option 2 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default TravelApprovalGuide;
