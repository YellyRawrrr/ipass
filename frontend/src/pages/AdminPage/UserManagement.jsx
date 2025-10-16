import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import Layout from '../../components/Layout';
import AddUser from '../../components/AdminComponent/AddUser';
import EditUser from '../../components/AdminComponent/EditUser';


const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 6;
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [userLevelFilter, setUserLevelFilter] = useState('all');

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/employees/');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filtering logic
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.username || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUserLevel = userLevelFilter === 'all' || 
      (user.user_level || '').toLowerCase() === userLevelFilter.toLowerCase();
    
    return matchesSearch && matchesUserLevel;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * usersPerPage, currentPage * usersPerPage);
  const goToPage = (page) => setCurrentPage(page);

  // Reset to first page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, userLevelFilter]);

  // Function to format employee type
  const formatEmployeeType = (employeeType) => {
    if (!employeeType) return '-';
    return employeeType
      .replace(/_/g, ' ')  // Replace underscores with spaces
      .toLowerCase()       // Convert to lowercase
      .replace(/\b\w/g, l => l.toUpperCase()); // Capitalize first letter of each word
  };

  const openAddModal = () => setIsAddModalOpen(true);
    const closeAddModal = () => {
        setIsAddModalOpen(false);
        fetchUsers();
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    };
    const closeEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedUser(null);
        fetchUsers();
    };

    const handleUserUpdated = (updatedUser) => {
        // Update the selectedUser with the fresh data from the server
        setSelectedUser(updatedUser);
        // Also refresh the users list to keep everything in sync
        fetchUsers();
    };


  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">User Management</h1>
          <button onClick={openAddModal} className="bg-blue-800 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            + Add New User
          </button>
        </div>

        {/* Search and Filter Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by first name, last name, or username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {/* User Level Filter */}
          <div className="sm:w-40">
            <select
              value={userLevelFilter}
              onChange={(e) => setUserLevelFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Levels</option>
              <option value="head">Head</option>
              <option value="employee">Employee</option>
              <option value="accountant">Accountant</option>
              <option value="bookkeeper">Bookkeeper</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-600">
          Showing {paginatedUsers.length} of {filteredUsers.length} users
          {searchTerm && ` matching "${searchTerm}"`}
          {userLevelFilter !== 'all' && ` with level "${userLevelFilter}"`}
        </div>

      <AddUser isOpen={isAddModalOpen} onClose={closeAddModal} fetchUsers={fetchUsers} />
      <EditUser isOpen={isEditModalOpen} onClose={closeEditModal} user={selectedUser} fetchUsers={fetchUsers} onUserUpdated={handleUserUpdated} />


        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full table-auto">
            <thead className="bg-blue-800">
              <tr>
                {['Firstname', 'Lastname', 'Username', 'User Level', 'Employee Type', 'Actions'].map((header) => (
                  <th
                    key={header}
                    className={`px-6 py-3 text-sm font-semibold text-white border-b ${
                      header === 'Actions' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-800 border-b">{user.first_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 border-b">{user.last_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 border-b">{user.username}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 border-b capitalize">{user.user_level}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 border-b">{formatEmployeeType(user.employee_type)}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 border-b text-right">
                      <button
                        onClick={() => openEditModal(user)}
                        className="bg-white text-blue-800 border border-blue-800 px-4 py-1.5 rounded-md hover:bg-blue-800 hover:text-white transition"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-gray-500 py-8">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-end items-center gap-2 px-6 py-4">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded border text-sm disabled:opacity-50"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={`px-3 py-1 rounded border text-sm ${page === currentPage ? 'bg-blue-800 text-white border-blue-800' : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-50'}`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded border text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default UserManagement;
