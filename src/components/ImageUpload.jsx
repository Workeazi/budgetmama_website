import { useState, useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';

export default function ImageUpload({ value, onChange, folder = 'misc', label = 'Image', bucket = 'images' }) {
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;
      const filePath = `${folder}/${fileName}`;

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (error) {
        throw new Error(error.message);
      }

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      onChange(publicUrl);
      toast.success('Image uploaded successfully');
    } catch (err) {
      console.error('Upload Error:', err);
      toast.error(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="form-group full">
      <label className="form-label">{label}</label>
      <div 
        style={{
          border: '2px dashed var(--border)',
          borderRadius: 12,
          padding: 24,
          textAlign: 'center',
          background: 'var(--surface-light)',
          cursor: uploading ? 'wait' : 'pointer',
          position: 'relative',
          overflow: 'hidden'
        }}
        onClick={() => !uploading && fileInput.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInput} 
          style={{ display: 'none' }} 
          accept="image/*"
          onChange={handleFileChange}
        />
        
        {value ? (
          <div style={{ position: 'relative' }}>
            <img src={value} alt="Preview" style={{ maxHeight: 160, borderRadius: 8, objectFit: 'contain' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s', borderRadius: 8 }}
                 onMouseEnter={e => e.currentTarget.style.opacity = 1}
                 onMouseLeave={e => e.currentTarget.style.opacity = 0}>
              <span style={{ color: '#fff', fontWeight: 500 }}>Click to change</span>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: 'var(--text-muted)' }}>
            <UploadCloud size={32} />
            <div>
              <span style={{ color: 'var(--accent)', fontWeight: 500 }}>Click to upload</span> or drag and drop
            </div>
            <div style={{ fontSize: 12 }}>PNG, JPG, GIF up to 5MB</div>
          </div>
        )}
        
        {uploading && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <div className="spinner" />
          </div>
        )}
      </div>
      <div style={{ marginTop: 12 }}>
        <input
          type="text"
          className="form-control"
          placeholder="Or paste image URL here..."
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
