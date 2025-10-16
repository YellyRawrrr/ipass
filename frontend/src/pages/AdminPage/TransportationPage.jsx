import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import axios from '../../api/axios';
import toast from 'react-hot-toast';

const TransportationPage = () => {
  const [transportations, setTransportations] = useState([]);
  const [newTransportation, setNewTransportation] = useState('');
  const [editTransportationId, setEditTransportationId] = useState(null);
  const [archivedTransportations, setArchivedTransportations] = useState([]);
  const [showArchivedModal, setShowArchivedModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmData, setConfirmData] = useState(null);

  const fetchTransportation = async (includeArchived = false) => {
    try {
      const res = await axios.get(`/transportation/?include_archived=${includeArchived}`);
      if (includeArchived) {
        setArchivedTransportations(res.data.filter(t => t.is_archived));
      } else {
        setTransportations(res.data.filter(t => !t.is_archived));
      }
    } catch (err) {
      console.error('Error fetching transportation:', err);
      toast.error('Failed to fetch transportations.');
    }
  };

  useEffect(() => {
    fetchTransportation();
  }, []);

  const handleAddTransportation = () => {
    if (!newTransportation.trim()) {
      toast.error('Transportation name cannot be empty.');
      return;
    }
    
    const action = editTransportationId ? 'update' : 'add';
    setConfirmAction(action);
    setConfirmData({ name: newTransportation, id: editTransportationId });
    setShowConfirmModal(true);
  };

  const handleEditTransportation = (transportation) => {
    setNewTransportation(transportation.means_of_transportation);
    setEditTransportationId(transportation.id);
  };

  // Removed: const confirmDelete = (id) => { ... };
  // Removed: const handleConfirmDelete = async () => { ... };

  const handleArchiveTransportation = (transportation) => {
    setConfirmAction('archive');
    setConfirmData({ id: transportation.id, name: transportation.means_of_transportation });
    setShowConfirmModal(true);
  };

  const handleRestoreTransportation = (transportation) => {
    setConfirmAction('restore');
    setConfirmData({ id: transportation.id, name: transportation.means_of_transportation });
    setShowConfirmModal(true);
  };

  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'archive') {
        await axios.patch(`/transportation/${confirmData.id}/`, { is_archived: true });
        toast.success('Transportation archived successfully!');
        fetchTransportation();
      } else if (confirmAction === 'restore') {
        await axios.patch(`/transportation/${confirmData.id}/`, { is_archived: false });
        toast.success('Transportation restored successfully!');
        fetchTransportation(true); // Refresh archived list
        fetchTransportation(); // Refresh active list
      } else if (confirmAction === 'update') {
        await axios.put(`/transportation/${confirmData.id}/`, {
          means_of_transportation: confirmData.name,
        });
        toast.success('Transportation updated successfully!');
        setNewTransportation('');
        setEditTransportationId(null);
        fetchTransportation();
      } else {
        await axios.post('/transportation/', {
          means_of_transportation: confirmData.name,
        });
        toast.success('Transportation added successfully!');
        setNewTransportation('');
        setEditTransportationId(null);
        fetchTransportation();
      }
    } catch (error) {
      console.error('Error performing action:', error);
      toast.error('Error performing action.');
    } finally {
      setShowConfirmModal(false);
      setConfirmAction(null);
      setConfirmData(null);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">Manage Transportations</h1>
          <div className="mb-4">
            <button
              onClick={() => {
                setShowArchivedModal(true);
                fetchTransportation(true);
              }}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 text-sm"
            >
              View Archived Transportations
            </button>
          </div>

          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={newTransportation}
              onChange={(e) => setNewTransportation(e.target.value)}
              placeholder="Enter new transportation type"
              className="flex-grow border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              onClick={handleAddTransportation}
              className="bg-blue-800 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              {editTransportationId ? 'Update Transportation' : 'Add Transportation'}
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl shadow border border-gray-200">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-blue-800 text-white text-sm font-semibold">
                <tr>
                  <th className="px-6 py-3">Transportation</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transportations.length === 0 ? (
                  <tr>
                    <td colSpan="2" className="px-6 py-8 text-center text-gray-500">
                      No active transportations found.
                    </td>
                  </tr>
                ) : (
                  transportations.map((transportation) => (
                    <tr key={transportation.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-800 border-b">{transportation.means_of_transportation}</td>
                      <td className="px-6 py-3 text-sm text-gray-800 border-b text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEditTransportation(transportation)}
                            className="inline-flex items-center bg-blue-800 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleArchiveTransportation(transportation)}
                            className="inline-flex items-center bg-red-700 hover:bg-red-600 text-white text-xs font-medium px-3 py-1.5 rounded-md transition"
                          >
                            Archive
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
      </div>

      {/* Archived Transportations Modal */}
      {showArchivedModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Archived Transportations</h3>
              <button
                onClick={() => setShowArchivedModal(false)}
                className="text-gray-500 hover:text-gray-800 text-sm"
              >
                ✕
              </button>
            </div>
            <div className="overflow-x-auto rounded-2xl shadow border border-gray-200">
              <table className="min-w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-700 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3">Transportation</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700 divide-y divide-gray-100">
                  {archivedTransportations.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="px-6 py-4 text-center text-gray-500">
                        No archived transportations found.
                      </td>
                    </tr>
                  ) : (
                    archivedTransportations.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3">{item.means_of_transportation}</td>
                        <td className="px-6 py-3 text-right">
                          <button
                            onClick={() => handleRestoreTransportation(item)}
                            className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition"
                          >
                            Restore
                          </button>
 
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {confirmAction === 'add' && 'Add Transportation'}
              {confirmAction === 'update' && 'Update Transportation'}
              {confirmAction === 'archive' && 'Archive Transportation'}
              {confirmAction === 'restore' && 'Restore Transportation'}
            </h2>
            <p className="text-gray-600 mb-6">
              {confirmAction === 'add' && `Are you sure you want to add "${confirmData?.name}"?`}
              {confirmAction === 'update' && `Are you sure you want to update this transportation to "${confirmData?.name}"?`}
              {confirmAction === 'archive' && `Are you sure you want to archive "${confirmData?.name}"?`}
              {confirmAction === 'restore' && `Are you sure you want to restore "${confirmData?.name}"?`}
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-md border border-gray-400 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`px-4 py-2 rounded-md text-white transition-colors ${
                  confirmAction === 'archive' || confirmAction === 'restore'
                    ? 'bg-red-700 hover:bg-red-600'
                    : 'bg-blue-800 hover:bg-blue-700'
                }`}
              >
                {confirmAction === 'add' && 'Add'}
                {confirmAction === 'update' && 'Update'}
                {confirmAction === 'archive' && 'Archive'}
                {confirmAction === 'restore' && 'Restore'}
              </button>
            </div>
          </div>
        </div>
      )}

    </Layout>
  );
};

export default TransportationPage;