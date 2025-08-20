import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Upload, File, Download, Trash2, Copy, Calendar, HardDrive } from 'lucide-react';

const Dashboard = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Fetch user's files
  const fetchFiles = async () => {
    try {
      const response = await axios.get('/api/files/my-files');
      setFiles(response.data.files);
    } catch (error) {
      toast.error('Failed to fetch files');
      console.error('Fetch files error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // File upload handling
  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', acceptedFiles[0]);

      const response = await axios.post('/api/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('File uploaded successfully!');
      fetchFiles(); // Refresh the file list
    } catch (error) {
      const message = error.response?.data?.message || 'Upload failed';
      toast.error(message);
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  // Delete file
  const handleDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      await axios.delete(`/api/files/${fileId}`);
      toast.success('File deleted successfully');
      fetchFiles(); // Refresh the file list
    } catch (error) {
      toast.error('Failed to delete file');
      console.error('Delete error:', error);
    }
  };

  // Copy access code to clipboard
  const copyToClipboard = (accessCode) => {
    navigator.clipboard.writeText(accessCode);
    toast.success('Access code copied to clipboard!');
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div className="loading"></div>
        <p style={{ marginTop: '16px', color: '#666' }}>Loading your files...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ color: 'white', marginBottom: '8px' }}>My Files</h1>
        <p style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
          Upload and manage your shared files
        </p>
      </div>

      {/* Upload Area */}
      <div className="card">
        <div
          {...getRootProps()}
          className={`file-card ${isDragActive ? 'dragover' : ''}`}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <div>
              <div className="loading" style={{ margin: '0 auto 16px' }}></div>
              <p>Uploading file...</p>
            </div>
          ) : (
            <div>
              <Upload size={48} style={{ color: '#667eea', marginBottom: '16px' }} />
              <h3 style={{ marginBottom: '8px' }}>
                {isDragActive ? 'Drop the file here' : 'Drag & drop a file here'}
              </h3>
              <p style={{ color: '#666', marginBottom: '16px' }}>
                or click to select a file (max 10MB)
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Files List */}
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Your Files ({files.length})</h2>
        
        {files.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <File size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>No files uploaded yet. Upload your first file above!</p>
          </div>
        ) : (
          <div className="file-list">
            {files.map((file) => (
              <div key={file.id} className="file-item">
                <div className="file-info">
                  <div className="file-icon">
                    <File size={20} />
                  </div>
                  <div className="file-details">
                    <h4>{file.originalName}</h4>
                    <p>
                      <HardDrive size={12} style={{ marginRight: '4px' }} />
                      {formatFileSize(file.size)} • 
                      <Calendar size={12} style={{ marginLeft: '8px', marginRight: '4px' }} />
                      {formatDate(file.createdAt)} • 
                      <Download size={12} style={{ marginLeft: '8px', marginRight: '4px' }} />
                      {file.downloads} downloads
                    </p>
                  </div>
                </div>
                
                <div className="file-actions">
                  <span className="access-code">
                    Code: {file.accessCode}
                  </span>
                  <button
                    onClick={() => copyToClipboard(file.accessCode)}
                    className="btn btn-secondary"
                    title="Copy access code"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(file.id)}
                    className="btn btn-danger"
                    title="Delete file"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
