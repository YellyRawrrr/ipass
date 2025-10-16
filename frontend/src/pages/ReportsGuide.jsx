import React from 'react';

const ReportsGuide = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-2xl font-light text-gray-900 mb-2">Reports Guide</h1>
        </div>

        {/* Reports Section */}
        <div className="mb-8">
          <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Reports</h2>
          <div className="space-y-6">
            <div className="border-b border-gray-100 pb-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select the type of report you want to generate (Travel Order/Liquidations).</h3>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/1reps.png" 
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Filter criteria</h3>
                  <p className="text-gray-600 mb-4">After selecting the desired filters, the report output will automatically appear on the screen.</p>
                  <p className="text-gray-600 mb-4"><strong>Optional:</strong> Click Export PDF to save a copy.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsGuide;
