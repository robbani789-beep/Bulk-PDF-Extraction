
import React, { useRef, useState } from 'react';
import { Upload, FileText, Layers } from 'lucide-react';
import { FileUploadProps } from '../types';

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelect, disabled }) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndUpload(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      validateAndUpload(Array.from(e.target.files));
    }
  };

  const validateAndUpload = (files: File[]) => {
    const validFiles: File[] = [];
    
    files.forEach(file => {
      if (file.type === 'application/pdf') {
        // Limit to ~100MB per file for safety
        if (file.size <= 100 * 1024 * 1024) {
          validFiles.push(file);
        } else {
          console.warn(`File ${file.name} is too large (skip).`);
        }
      }
    });

    if (validFiles.length === 0) {
      alert("Please upload valid PDF files (max 100MB each).");
      return;
    }
    
    onFilesSelect(validFiles);
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div 
      className={`relative w-full max-w-2xl mx-auto h-64 rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out flex flex-col items-center justify-center cursor-pointer
        ${dragActive ? "border-indigo-500 bg-indigo-50 scale-[1.01]" : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50"}
        ${disabled ? "opacity-50 pointer-events-none grayscale" : ""}
      `}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={onButtonClick}
    >
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept="application/pdf"
        multiple
        onChange={handleChange}
        disabled={disabled}
      />
      
      <div className="flex flex-col items-center text-center p-6 space-y-4">
        <div className={`p-4 rounded-full ${dragActive ? 'bg-indigo-200 text-indigo-700' : 'bg-indigo-100 text-indigo-600'}`}>
          {dragActive ? <Layers className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-700">
            {dragActive ? "Drop files here" : "Click or drag to upload PDFs"}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Supports Bulk Upload • Bengali & English • Max 100MB/file
          </p>
        </div>
      </div>
    </div>
  );
};
