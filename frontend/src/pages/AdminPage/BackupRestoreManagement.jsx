import React, { useState, useEffect, useRef } from 'react';
import Layout from '../../components/Layout';
import axios from '../../api/axios';
import { FaUpload, FaSpinner, FaExclamationTriangle, FaFolderOpen, FaDatabase } from 'react-icons/fa';
import toast from 'react-hot-toast';

const BackupRestoreManagement = () => {
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedBackupPath, setSelectedBackupPath] = useState('');
  const [selectedRestorePath, setSelectedRestorePath] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmData, setConfirmData] = useState(null);

  const fileInputRef = useRef(null);
  const pollingActiveRef = useRef(false); // Prevent multiple polling instances

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      pollingActiveRef.current = false;
    };
  }, []);

  // Handle backup path selection
  const handleBackupPathSelect = async () => {
    try {
      // Use the File System Access API if available (modern browsers)
      if ('showSaveFilePicker' in window) {
        const fileHandle = await window.showSaveFilePicker({
          suggestedName: `backup_${new Date().toISOString().split('T')[0]}.sql`,
          types: [{
            description: 'SQL Database Backup Files',
            accept: {
              'application/sql': ['.sql'],
              'text/plain': ['.sql'],
            },
          }],
        });
        
        // Store the file handle for later use
        setSelectedBackupPath(fileHandle.name);
        // Store the file handle in a ref or state for actual file writing
        window.selectedBackupFileHandle = fileHandle;
        
        toast.success(`Backup location selected`);
      } else {
        // Fallback for older browsers - just set a placeholder
        setSelectedBackupPath('Download to default folder (browser limitation)');
        toast.info('Your browser will download to the default folder. For custom location selection, please use Chrome, Edge, or Firefox.');
      }
    } catch (error) {
      console.error('Error selecting backup path:', error);
      if (error.name === 'AbortError') {
        // User cancelled the file selection dialog - this is normal, don't show error
        console.log('User cancelled backup location selection');
      } else {
        toast.error('Failed to select backup location');
      }
    }
  };

  // Handle restore file selection
  const handleRestoreFileSelect = async () => {
    try {
      // Use the File System Access API if available (modern browsers)
      if ('showOpenFilePicker' in window) {
        const [fileHandle] = await window.showOpenFilePicker({
          types: [{
            description: 'SQL Database Backup Files',
            accept: {
              'application/sql': ['.sql'],
              'text/plain': ['.sql'],
            },
          }],
          multiple: false
        });
        const file = await fileHandle.getFile();
        
        // Validate file
        if (!file.name.toLowerCase().endsWith('.sql')) {
          toast.error('Please select a valid SQL backup file.');
          return;
        }
        
        if (file.size === 0) {
          toast.error('The selected file is empty. Please select a valid backup file with content.');
          return;
        }
        
        console.log('Selected file:', {
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified
        });
        
        setSelectedFile(file);
        setSelectedRestorePath(file.name);
        toast.success(`Backup file selected: ${file.name}`);
      } else {
        // Fallback for older browsers
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.sql';
        input.style.display = 'none';
        input.onchange = (e) => {
          const file = e.target.files[0];
          if (file) {
            if (!file.name.toLowerCase().endsWith('.sql')) {
              toast.error('Please select a valid SQL backup file.');
              return;
            }
            
            if (file.size === 0) {
              toast.error('The selected file is empty.');
              return;
            }
            
            console.log('Selected file:', {
              name: file.name,
              size: file.size,
              type: file.type,
              lastModified: file.lastModified
            });
            
            setSelectedFile(file);
            setSelectedRestorePath(file.name);
            toast.success(`Backup file selected: ${file.name}`);
          }
        };
        document.body.appendChild(input);
        input.click();
        document.body.removeChild(input);
      }
    } catch (error) {
      console.error('Error selecting restore file:', error);
      if (error.name === 'AbortError') {
        // User cancelled the file selection dialog - this is normal, don't show error
        console.log('User cancelled file selection');
      } else {
        toast.error('Failed to select restore file');
      }
    }
  };

  // Show backup confirmation
  const handleCreateBackup = () => {
    if (creating) {
      console.log('Backup creation already in progress, ignoring duplicate call');
      return;
    }

    if (!selectedBackupPath) {
      toast.error('Please select a backup location');
      return;
    }

    setConfirmAction('backup');
    setConfirmData({ path: selectedBackupPath });
    setShowConfirmModal(true);
  };

  // Execute backup after confirmation
  const executeBackup = async () => {
    try {
      setCreating(true);
      
      // Use default backup data
      const backupData = {
        name: `backup_${new Date().toISOString().split('T')[0]}`,
        backup_type: 'full',
        description: 'Database backup created via simplified UI'
      };
      
      console.log('Creating backup with data:', backupData);
      console.log('Selected backup path:', selectedBackupPath);
      
      // Create backup on server
      const response = await axios.post('/backups/', backupData);
      console.log('Backup creation response:', response.data);
      
      // If backup was created successfully, wait for it to complete and then download
      if (response.data && response.data.id) {
        toast.success('Backup creation started. Please wait for it to complete...');
        
        // Poll for backup completion
        const pollForCompletion = async (backupId, maxAttempts = 30) => {
          if (pollingActiveRef.current) {
            console.log('Polling already active, ignoring duplicate call');
            return;
          }
          
          pollingActiveRef.current = true;
          let downloadTriggered = false; // Prevent multiple downloads
          console.log(`Starting polling for backup ${backupId}, max attempts: ${maxAttempts}`);
          
          for (let i = 0; i < maxAttempts; i++) {
            try {
              console.log(`Polling attempt ${i + 1}/${maxAttempts} for backup ${backupId}`);
              const statusResponse = await axios.get(`/backups/${backupId}/`);
              const backup = statusResponse.data;
              
              console.log(`Backup ${backupId} status: ${backup.status}, downloadTriggered: ${downloadTriggered}`);
              
              if (backup.status === 'completed' && !downloadTriggered) {
                downloadTriggered = true; // Prevent multiple downloads
                console.log('Backup completed, starting download...');
                
                try {
                  // Download the completed backup file
                  console.log(`Downloading backup ${backupId}...`);
                  const downloadResponse = await axios.get(`/backups/${backupId}/download/`, {
                    responseType: 'blob',
                  });
                  
                  console.log('Download response received, size:', downloadResponse.data.size);
                  console.log('window.selectedBackupFileHandle exists:', !!window.selectedBackupFileHandle);
                  console.log('selectedBackupPath:', selectedBackupPath);
                  
                  // Check if we have File System Access API support
                  if (window.selectedBackupFileHandle) {
                    console.log('Using File System Access API for download');
                    try {
                      // Write the file to the selected location using File System Access API
                      const writable = await window.selectedBackupFileHandle.createWritable();
                      await writable.write(downloadResponse.data);
                      await writable.close();
                      
                      console.log('File written successfully using File System Access API');
                      toast.success(`Backup completed and saved to: ${selectedBackupPath}`);
                      
                      // Clear the file handle to prevent fallback
                      window.selectedBackupFileHandle = null;
                    } catch (fsError) {
                      console.error('File System Access API failed, falling back to download:', fsError);
                      // If File System Access API fails, fall back to download
                      const blob = new Blob([downloadResponse.data], { type: 'application/sql' });
                      const url = window.URL.createObjectURL(blob);
                      
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = `${backupData.name}.sql`;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      
                      window.URL.revokeObjectURL(url);
                      console.log('File downloaded successfully using fallback method after FS API failure');
                      toast.success('Backup completed and downloaded to your default download folder');
                    }
                  } else {
                    console.log('Using fallback download method (no File System Access API handle)');
                    // Fallback: trigger download using traditional method
                    const blob = new Blob([downloadResponse.data], { type: 'application/sql' });
                    const url = window.URL.createObjectURL(blob);
                    
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${backupData.name}.sql`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    
                    window.URL.revokeObjectURL(url);
                    console.log('File downloaded successfully using fallback method');
                    toast.success('Backup completed and downloaded to your default download folder');
                  }
                  pollingActiveRef.current = false; // Reset polling flag
                  return;
                } catch (downloadError) {
                  console.error('Error downloading backup:', downloadError);
                  toast.error('Backup completed but failed to download');
                  pollingActiveRef.current = false; // Reset polling flag
                  window.selectedBackupFileHandle = null; // Clear file handle on error
                  return;
                }
              } else if (backup.status === 'failed') {
                console.log(`Backup ${backupId} failed`);
                toast.error('Backup creation failed');
                pollingActiveRef.current = false; // Reset polling flag
                window.selectedBackupFileHandle = null; // Clear file handle on failure
                return;
              } else if (downloadTriggered) {
                console.log('Download already triggered, skipping');
                pollingActiveRef.current = false; // Reset polling flag
                window.selectedBackupFileHandle = null; // Clear file handle
                return;
              }
              
              // Wait 2 seconds before checking again
              console.log(`Waiting 2 seconds before next poll attempt...`);
              await new Promise(resolve => setTimeout(resolve, 2000));
            } catch (error) {
              console.error('Error checking backup status:', error);
              pollingActiveRef.current = false; // Reset polling flag
              window.selectedBackupFileHandle = null; // Clear file handle on error
              break;
            }
          }
          
          if (!downloadTriggered) {
            console.log(`Backup ${backupId} polling timed out`);
            toast.error('Backup creation timed out. Please check the backup list for status.');
          }
          
          pollingActiveRef.current = false; // Reset polling flag
          window.selectedBackupFileHandle = null; // Clear file handle on timeout
        };
        
        // Start polling in the background
        pollForCompletion(response.data.id);
      } else {
        toast.success('Backup creation started successfully');
      }
      
      // Reset form (but keep file handle for download)
      setSelectedBackupPath('');
      // Don't clear window.selectedBackupFileHandle here - it's needed for download
    } catch (error) {
      console.error('Error creating backup:', error);
      toast.error('Failed to create backup');
      pollingActiveRef.current = false; // Reset polling flag on error
      window.selectedBackupFileHandle = null; // Clear file handle on error
    } finally {
      setCreating(false);
    }
  };

  // Show restore confirmation
  const handleCreateRestore = () => {
    if (!selectedFile) {
      toast.error('Please select a backup file');
      return;
    }

    setConfirmAction('restore');
    setConfirmData({ fileName: selectedFile.name, fileSize: selectedFile.size });
    setShowConfirmModal(true);
  };

  // Execute restore after confirmation
  const executeRestore = async () => {
    try {
      setUploading(true);
      const formData = new FormData();
      
      // Ensure we have a valid file object
      if (!selectedFile || !(selectedFile instanceof File)) {
        toast.error('Invalid file selected. Please try again.');
        return;
      }
      
      // Append the file with explicit filename
      formData.append('backup_file', selectedFile, selectedFile.name);
      formData.append('description', 'Database restore via simplified UI');
      
      console.log('Sending restore request with file:', selectedFile.name);

      const response = await axios.post('/restores/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Restore response:', response.data);
      toast.success('Restore operation started successfully');
      setSelectedFile(null);
      setSelectedRestorePath('');
    } catch (error) {
      console.error('Error creating restore operation:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.data) {
        // Display specific validation errors
        const errors = error.response.data;
        console.log('Detailed error response:', errors);
        
        if (typeof errors === 'object') {
          const errorMessages = Object.values(errors).flat();
          console.log('Error messages:', errorMessages);
          toast.error(`Validation error: ${errorMessages.join(', ')}`);
        } else {
          toast.error(`Error: ${errors}`);
        }
      } else {
        toast.error('Failed to start restore operation');
      }
    } finally {
      setUploading(false);
    }
  };

  // Handle confirmation action
  const handleConfirmAction = async () => {
    try {
      if (confirmAction === 'backup') {
        await executeBackup();
      } else if (confirmAction === 'restore') {
        await executeRestore();
      }
    } catch (error) {
      console.error('Error executing action:', error);
      toast.error('Error executing action');
    } finally {
      setShowConfirmModal(false);
      setConfirmAction(null);
      setConfirmData(null);
    }
  };

  // Handle file change for fallback
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.sql')) {
        toast.error('Please select a valid SQL backup file.');
        return;
      }
      
      if (file.size === 0) {
        toast.error('The selected file is empty.');
        return;
      }
      
      setSelectedFile(file);
      setSelectedRestorePath(file.name);
      toast.success(`Backup file selected: ${file.name}`);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6 mt-10 bg-white rounded-lg shadow-md">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Database Management</h1>
          <p className="text-gray-600">Create backups and restore your database</p>
        </div>

        {/* Simple Two Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Backup Section */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <FaDatabase className="text-blue-600 mr-3" size={20} />
              <h3 className="text-lg font-semibold text-gray-800">Create Backup</h3>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={handleBackupPathSelect}
                className="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-left"
              >
                {selectedBackupPath || 'Select save location...'}
              </button>
              
              <button
                onClick={handleCreateBackup}
                disabled={creating || !selectedBackupPath}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {creating && <FaSpinner className="animate-spin" size={14} />}
                {creating ? 'Creating...' : 'Create Backup'}
              </button>
            </div>
          </div>

          {/* Restore Section */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <FaUpload className="text-green-600 mr-3" size={20} />
              <h3 className="text-lg font-semibold text-gray-800">Restore Database</h3>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={handleRestoreFileSelect}
                className="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-left"
              >
                {selectedRestorePath || 'Select backup file...'}
              </button>
              
              <button
                onClick={handleCreateRestore}
                disabled={uploading || !selectedFile}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {uploading && <FaSpinner className="animate-spin" size={14} />}
                {uploading ? 'Restoring...' : 'Restore Database'}
              </button>
            </div>
          </div>
        </div>

        {/* Hidden file input for fallback */}
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          accept=".sql"
          onChange={handleFileChange}
        />

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                {confirmAction === 'backup' && 'Create Backup'}
                {confirmAction === 'restore' && 'Restore Database'}
              </h2>
              <p className="text-gray-600 mb-6">
                {confirmAction === 'backup' && `Are you sure you want to create a backup and save it to "${confirmData?.path}"?`}
                {confirmAction === 'restore' && `Are you sure you want to restore the database using "${confirmData?.fileName}"?`}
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
                    confirmAction === 'restore'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {confirmAction === 'backup' && 'Create Backup'}
                  {confirmAction === 'restore' && 'Restore'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default BackupRestoreManagement;