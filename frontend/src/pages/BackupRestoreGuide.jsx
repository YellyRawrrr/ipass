import React from 'react';

const BackupRestoreGuide = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-2xl font-light text-gray-900 mb-2">Backup & Restore Guide</h1>
        </div>

        {/* Backup Section */}
        <div className="mb-8">
          <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Backup</h2>
          <div className="space-y-6">
            <div className="border-b border-gray-100 pb-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Click "Select Save Location" to choose where you want to store your backup.</h3>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/1backup.png" 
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Click Create backup to save the backup in the selected location.</h3>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/2backup.png" 
                      alt="Step 2 illustration"
                      className="w-full max-w-lg rounded border border-gray-200"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Restore Section */}
        <div className="mb-8">
          <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Restore</h2>
          <div className="space-y-6">
            <div className="border-b border-gray-100 pb-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Click the select backup file to choose the backup file you want to restore.</h3>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/1restore.png" 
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Click restore to restore the checkpoint.</h3>
                  <div className="mb-4">
                    <img 
                      src="/src/pages/Help/Help Image/2restore.png" 
                      alt="Step 2 illustration"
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

export default BackupRestoreGuide;
