import React from 'react';

const UserManagementGuide = () => {

  return (
    <div className="min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-2xl font-light text-gray-900 mb-2">User Management Guide</h1>
            <p className="text-gray-500 text-sm">Manage users and permissions in the system</p>
          </div>

          {/* Add New User Section */}
          <div className="mb-8">
            <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Add New User</h2>
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click the User Management in the menu bar, then click the Add New User to add a new user.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/1UserMngmnt.png" 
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
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Fill out the information needed. Click Save User after filling up all the fields.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/2Usermngmnt.png" 
                        alt="Step 2 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6 last:border-b-0">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">To check the newly added user, click the user management in the menu bar.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/3usermngmnt.png" 
                        alt="Step 3 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Edit User Section */}
          <div className="mb-8">
            <h2 className="text-xl font-medium text-gray-900 mb-6 text-center">Edit User</h2>
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    1
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click the Edit button of the user you want to edit.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/1edit.png" 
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
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Edit the user's information.</h3>
                    <div className="mb-4">
                      <img 
                        src="/src/pages/Help/Help Image/2edit.png" 
                        alt="Step 2 illustration"
                        className="w-full max-w-lg rounded border border-gray-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-6 last:border-b-0">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0 mt-1">
                    3
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Click "Update User."</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
  );
};

export default UserManagementGuide;
