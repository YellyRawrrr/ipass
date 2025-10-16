import React from 'react';

const LiquidationManagementGuide = () => {
  return (
    <div className="min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-2xl font-light text-gray-900 mb-2">Liquidation Management Guide</h1>
          </div>

          {/* Liquidation Management Section */}
          <div className="mb-8">
            <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Liquidation Management</h2>
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click the liquidation menu, on the liquidation requirements, you can submit your after travel report, certificate of travel completed and certificate of appearance.</h3>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click after the travel report, fill up the fields, and then click submit.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/1atr.png" 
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
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click certificate of travel completed, fill up the fields and then click submit.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/2ctc.png" 
                        alt="Step 3 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6 last:border-b-0">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    4
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click certificate of appearance, upload a image/pdf from your pc and click submit.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/3CA.png" 
                        alt="Step 4 illustration"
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

export default LiquidationManagementGuide;
