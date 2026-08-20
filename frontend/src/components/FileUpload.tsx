import React, { useRef, useState } from 'react';
import { UploadCloud, File, AlertCircle, CheckCircle2 } from 'lucide-react';

interface FileUploadProps {
  accept: string;
  label: string;
  onFileSelect: (file: File) => void;
  statusMsg?: string;
  success?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  accept, 
  label, 
  onFileSelect,
  statusMsg,
  success
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  return (
    <div className="form-group">
      <div 
        className={`upload-zone ${isDragOver ? 'dragover' : ''}`}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          style={{ display: 'none' }}
          accept={accept}
          onChange={handleFileChange}
        />
        <UploadCloud size={48} className="text-secondary" style={{ marginBottom: '16px', opacity: 0.8 }} />
        <h3 style={{ marginBottom: '8px' }}>{selectedFile ? selectedFile.name : label}</h3>
        <p style={{ fontSize: '0.85rem' }}>
          {selectedFile 
            ? `Size: ${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
            : `Drag & Drop or click to browse files (${accept.replace(/,/g, ', ')})`
          }
        </p>
      </div>

      {statusMsg && (
        <div style={{ 
          marginTop: '12px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          fontSize: '0.9rem',
          color: success ? '#34d399' : '#f87171' 
        }}>
          {success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{statusMsg}</span>
        </div>
      )}
    </div>
  );
};
