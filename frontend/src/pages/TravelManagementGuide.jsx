import React from 'react';

const TravelManagementGuide = () => {
  return (
    <div className="min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-2xl font-light text-gray-900 mb-2">Travel Management Guide</h1>
          </div>

          {/* Travel Management Section */}
          <div className="mb-8">
            <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Travel Management</h2>
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click My Travels in the menu bar.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/1travels.png" 
                        alt="Step 1 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6 last:border-b-0">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    2
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click the View under Actions if you want to view specific travel and generate a PDF.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/2travels.png" 
                        alt="Step 2 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Creating a Travel Request Section */}
          <div className="mb-8">
            <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Creating a Travel Request</h2>
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click the Add New Travel button</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/1travels.png" 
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
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Select the Mode of Filing Immediate/Not Immediate</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/1step.png" 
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
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Fill out the employee details for creating a travel request.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/2step.png" 
                        alt="Step 3 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    4
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Fill out the itineraries field. For multiple itineraries to add, click Add Itinerary.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/3step.png" 
                        alt="Step 4 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6 last:border-b-0">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    5
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click "Download Travel PDF" and attach the signature, and after that, upload it on the signature.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/4step.png" 
                        alt="Step 5 illustration"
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

export default TravelManagementGuide;
