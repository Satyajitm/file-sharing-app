import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Download, File, Lock, Calendar, HardDrive } from 'lucide-react';

const DownloadPage = () => {
  const { accessCode } = useParams();
  const [fileInfo, setFileInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [providedCode, setProvidedCode] = useState('');
  const [error, setError] = useState('');

  // Fetch file info
  useEffect(() => {
    const fetchFileInfo = async () => {
      try {
        const response = await axios.get(`/api/files/info/${accessCode}`);
        setFileInfo(response.data);
      } catch (error) {
        setError('File not found or access denied');
        toast.error('File not found');
      } finally {
        setLoading(false);
      }
    };

    fetchFileInfo();
  }, [accessCode]);

  // Handle download
  const handleDownload = async (e) => {
    e.preventDefault();
    
    if (!providedCode.trim()) {
      toast.error('Please enter the access code');
      return;
    }

    setDownloading(true);
    
    try {
      const response = await axios.post(`/api/files/download/${accessCode}`, {
        providedCode: providedCode.trim()
      }, {
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileInfo.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Download started!');
      setProvidedCode('');
    } catch (error) {
      const message = error.response?.data?.message || 'Download failed';
      toast.error(message);
      console.error('Download error:', error);
    } finally {
      setDownloading(false);
    }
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
        <p style={{ marginTop: '16px', color: '#666' }}>Loading file information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="download-container">
        <div className="download-header">
          <h1>File Not Found</h1>
          <p>The file you're looking for doesn't exist or has been removed.</p>
        </div>
        
        <div className="card">
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <File size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="download-container">
      <div className="download-header">
        <h1>Download File</h1>
        <p>Enter the access code to download this file</p>
      </div>

      <div className="card">
        {/* File Preview */}
        <div className="file-preview">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div className="file-icon">
              <File size={20} />
            </div>
            <h3>{fileInfo.originalName}</h3>
          </div>
          <p>
            <HardDrive size={12} style={{ marginRight: '4px' }} />
            Size: {formatFileSize(fileInfo.size)}
          </p>
          <p>
            <Calendar size={12} style={{ marginRight: '4px' }} />
            Uploaded: {formatDate(fileInfo.createdAt)}
          </p>
        </div>

        {/* Access Code Form */}
        <form onSubmit={handleDownload}>
          <div className="form-group">
            <label htmlFor="accessCode" className="form-label">
              <Lock size={16} />
              Access Code
            </label>
            <input
              type="text"
              id="accessCode"
              className="form-input"
              value={providedCode}
              onChange={(e) => setProvidedCode(e.target.value)}
              placeholder="Enter the 6-digit access code"
              maxLength={6}
              style={{ fontFamily: 'monospace', fontSize: '18px', textAlign: 'center' }}
            />
            <p style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
              Enter the 6-digit code provided by the file owner
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={downloading || !providedCode.trim()}
            style={{ width: '100%' }}
          >
            {downloading ? (
              <div className="loading"></div>
            ) : (
              <>
                <Download size={16} />
                Download File
              </>
            )}
          </button>
        </form>

        <div style={{ marginTop: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
          <h4 style={{ marginBottom: '8px', color: '#333' }}>How it works:</h4>
          <ol style={{ margin: 0, paddingLeft: '20px', color: '#666' }}>
            <li>Get the 6-digit access code from the file owner</li>
            <li>Enter the code in the field above</li>
            <li>Click download to get your file</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default DownloadPage;
