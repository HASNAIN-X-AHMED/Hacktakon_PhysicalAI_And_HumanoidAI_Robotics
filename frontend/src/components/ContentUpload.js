import React, { useState } from 'react';
import { apiService } from '../services/api';

const ContentUpload = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [contentType, setContentType] = useState('text'); // 'text' or 'file'
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
  };

  const handleUpload = async () => {
    if ((contentType === 'file' && !file) || (contentType === 'text' && !text.trim())) {
      setUploadStatus('Please provide content to upload');
      return;
    }

    setIsUploading(true);
    setUploadStatus('Uploading...');
    setProgress(0);

    try {
      let contentToUpload = '';
      let contentId = '';

      if (contentType === 'file') {
        // Read file content
        const fileContent = await readFileContent(file);
        contentToUpload = fileContent;
        contentId = `file_${Date.now()}_${file.name}`;
      } else {
        contentToUpload = text;
        contentId = `text_${Date.now()}`;
      }

      // Update progress
      setProgress(30);
      setUploadStatus('Processing content...');

      // Call the RAG upload API
      const response = await apiService.api.post('/rag/upload', {
        content: contentToUpload,
        content_id: contentId,
        metadata: {
          type: contentType,
          source: contentType === 'file' ? file?.name : 'manual_text',
          upload_time: new Date().toISOString(),
          user_id: localStorage.getItem('user_id') || 'anonymous'
        }
      });

      setProgress(100);
      setUploadStatus('Content uploaded and indexed successfully!');
      console.log('Upload response:', response.data);

      // Reset form
      if (contentType === 'file') {
        setFile(null);
      } else {
        setText('');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus(`Upload failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const readFileContent = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const handleIndexAll = async () => {
    setIsUploading(true);
    setUploadStatus('Indexing all textbook content...');
    setProgress(0);

    try {
      const response = await apiService.api.post('/rag/index-all');
      setProgress(100);
      setUploadStatus('All textbook content indexed successfully!');
      console.log('Index response:', response.data);
    } catch (error) {
      console.error('Index error:', error);
      setUploadStatus(`Indexing failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="content-upload-container">
      <h3>Upload Content for RAG System</h3>

      <div className="content-type-selector">
        <label>
          <input
            type="radio"
            value="text"
            checked={contentType === 'text'}
            onChange={(e) => setContentType(e.target.value)}
          />
          Enter Text
        </label>
        <label>
          <input
            type="radio"
            value="file"
            checked={contentType === 'file'}
            onChange={(e) => setContentType(e.target.value)}
          />
          Upload File
        </label>
      </div>

      {contentType === 'text' ? (
        <div className="text-input-section">
          <textarea
            value={text}
            onChange={handleTextChange}
            placeholder="Paste or type your content here..."
            rows="6"
            disabled={isUploading}
          />
        </div>
      ) : (
        <div className="file-input-section">
          <input
            type="file"
            onChange={handleFileChange}
            accept=".txt,.md,.pdf,.doc,.docx"
            disabled={isUploading}
          />
          {file && <p className="file-info">Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)</p>}
        </div>
      )}

      <div className="upload-actions">
        <button
          onClick={handleUpload}
          disabled={isUploading || ((contentType === 'file' && !file) || (contentType === 'text' && !text.trim()))}
        >
          {isUploading ? 'Uploading...' : 'Upload Content'}
        </button>

        <button
          onClick={handleIndexAll}
          disabled={isUploading}
          className="index-all-button"
        >
          Index All Textbook Content
        </button>
      </div>

      {(uploadStatus || progress > 0) && (
        <div className="upload-status">
          {progress > 0 && (
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          )}
          <p className={`status-message ${uploadStatus.includes('failed') ? 'error' : ''}`}>
            {uploadStatus}
          </p>
        </div>
      )}

      <style jsx>{`
        .content-upload-container {
          max-width: 600px;
          margin: 1rem auto;
          padding: 1.5rem;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          background-color: #fafafa;
        }

        .content-upload-container h3 {
          margin-top: 0;
          color: #333;
        }

        .content-type-selector {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .content-type-selector label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .text-input-section textarea {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-family: inherit;
          font-size: 1rem;
          resize: vertical;
        }

        .file-input-section {
          margin-bottom: 1rem;
        }

        .file-input-section input[type="file"] {
          margin-bottom: 0.5rem;
        }

        .file-info {
          color: #666;
          font-size: 0.9rem;
          margin: 0;
        }

        .upload-actions {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .upload-actions button {
          padding: 0.75rem 1.5rem;
          border: 1px solid #4f6fef;
          border-radius: 6px;
          background-color: white;
          color: #4f6fef;
          cursor: pointer;
          font-weight: 500;
        }

        .upload-actions button:hover:not(:disabled) {
          background-color: #4f6fef;
          color: white;
        }

        .upload-actions button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .index-all-button {
          background-color: #28a745;
          color: white;
          border-color: #28a745;
        }

        .index-all-button:hover:not(:disabled) {
          background-color: #218838;
          border-color: #1e7e34;
        }

        .upload-status {
          margin-top: 1rem;
        }

        .progress-bar {
          height: 8px;
          background-color: #e0e0e0;
          border-radius: 4px;
          margin-bottom: 0.5rem;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #4f6fef, #3a56d4);
          transition: width 0.3s ease;
        }

        .status-message {
          margin: 0;
          font-size: 0.9rem;
        }

        .status-message.error {
          color: #dc3545;
        }
      `}</style>
    </div>
  );
};

export default ContentUpload;