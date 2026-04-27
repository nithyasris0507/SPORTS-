import { useState, useRef } from 'react';
import { UploadCloud, FileImage, CheckCircle, X } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function UploadPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setUploadResult(null);

    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_URL}/media/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUploadResult({ success: true, message: `Uploaded! Hash: ${data.hash}` });
      } else {
        setUploadResult({ success: false, message: data.detail || 'Upload failed.' });
      }
    } catch (err) {
      setUploadResult({ success: false, message: 'Network error. Is the backend running?' });
    }
    setUploading(false);
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setUploadResult(null);
  };

  return (
    <div>
      <div className="header-section">
        <div>
          <h1>Upload Media</h1>
          <p className="subtitle">Register official sports media for protection</p>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        id="upload-dropzone"
        className={`upload-area ${dragActive ? 'drag-active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <div className="upload-icon">
          <UploadCloud size={32} />
        </div>
        <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
          Drag & drop your media here
        </h3>
        <p>or click to browse — Supports images (JPG, PNG) and videos (MP4, AVI)</p>
      </div>

      {/* File Preview */}
      {file && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <FileImage size={20} style={{ color: 'var(--primary)' }} />
              <div>
                <p style={{ fontWeight: 600 }}>{file.name}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {(file.size / 1024).toFixed(1)} KB — {file.type}
                </p>
              </div>
            </div>
            <button onClick={clearFile} style={{
              background: 'none', border: 'none', color: 'var(--text-muted)',
              cursor: 'pointer', padding: '0.5rem'
            }}>
              <X size={20} />
            </button>
          </div>

          {/* Image Preview */}
          {preview && (
            <div style={{
              borderRadius: 'var(--radius-md)', overflow: 'hidden',
              border: '1px solid var(--border-color)', marginBottom: '1.5rem',
              maxHeight: '400px', display: 'flex', justifyContent: 'center',
              background: '#000'
            }}>
              <img src={preview} alt="Preview" style={{ maxHeight: '400px', objectFit: 'contain' }} />
            </div>
          )}

          {/* Upload Button */}
          <button
            id="upload-submit-btn"
            className="btn-primary"
            onClick={handleUpload}
            disabled={uploading}
            style={{ width: '100%', justifyContent: 'center', padding: '1rem' }}
          >
            {uploading ? (
              <><span className="spinner"></span> Uploading &amp; Hashing...</>
            ) : (
              <><UploadCloud size={20} /> Upload &amp; Generate Fingerprint</>
            )}
          </button>

          {/* Result Message */}
          {uploadResult && (
            <div style={{
              marginTop: '1rem', padding: '1rem', borderRadius: 'var(--radius-sm)',
              background: uploadResult.success ? 'rgba(74, 222, 128, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${uploadResult.success ? 'rgba(74, 222, 128, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              display: 'flex', alignItems: 'center', gap: '0.75rem'
            }}>
              <CheckCircle size={20} style={{ color: uploadResult.success ? '#4ade80' : '#ef4444' }} />
              <span style={{ fontWeight: 500 }}>{uploadResult.message}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default UploadPage;
