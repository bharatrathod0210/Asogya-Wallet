import { useState, useEffect } from 'react';
import { Plus, Trash2, FileSearch } from 'lucide-react';
import { documentService } from '../services/api';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/ConfirmDialog';

const DOC_TYPES = ['prescription', 'lab_report', 'scan', 'insurance', 'discharge_summary', 'other'];

const UploadModal = ({ onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState('other');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Select a file first');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('document_type', docType);
      if (tags) fd.append('tags', JSON.stringify(tags.split(',').map(t => t.trim())));
      await documentService.upload(fd);
      toast.success('Uploaded! OCR running in background.');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <h2 className="modal-title">Upload Document</h2>
        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">File *</label>
            <input type="file" className="input" accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.txt"
              onChange={e => setFile(e.target.files[0])} required />
          </div>
          <div className="input-group">
            <label className="input-label">Document Type</label>
            <select className="input" value={docType} onChange={e => setDocType(e.target.value)}>
              {DOC_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">Tags (comma separated)</label>
            <input className="input" placeholder="diabetes, 2024" value={tags} onChange={e => setTags(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DocumentsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await documentService.getAll();
      setItems(res.data.data || []);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => { setConfirmId(id); };
  const doDelete = async () => {
    try { await documentService.delete(confirmId); toast.success('Deleted'); fetchData(); }
    catch { toast.error('Failed'); }
    finally { setConfirmId(null); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="page-subtitle">Medical documents with automatic OCR extraction</p>
        </div>
        <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
          <Plus size={16} /> Upload
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ margin: '0 auto 1rem' }} /> Loading...
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ padding: '3rem' }}>
            <FileSearch size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
            <p>No documents found</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>File</th><th>Type</th><th>OCR Status</th><th>Uploaded</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {items.map(doc => (
                  <tr key={doc.document_id}>
                    <td>
                      <a href={doc.file_url} target="_blank" rel="noopener noreferrer"
                        style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>
                        {doc.file_name || doc.file_url?.split('/').pop()}
                      </a>
                    </td>
                    <td><span className="badge badge-gray">{doc.document_type?.replace('_', ' ')}</span></td>
                    <td>
                      <span className={`badge ${doc.ocr_status === 'completed' ? 'badge-active' : doc.ocr_status === 'failed' ? 'badge-deleted' : 'badge-pending'}`}>
                        {doc.ocr_status}
                      </span>
                    </td>
                    <td>{new Date(doc.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(doc.document_id)} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {uploadOpen && <UploadModal onClose={() => setUploadOpen(false)} onSuccess={fetchData} />}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete Document"
        message="This document will be deleted."
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
};

export default DocumentsPage;
