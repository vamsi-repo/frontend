import React, { useState, useRef } from 'react';
import { Button } from './ui/button';
import { toast } from '../hooks/use-toast';
import * as apiService from '../services/api';

interface FileUploadProps {
  onUploadSuccess: (data: any) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };

  const uploadFile = async (file: File) => {
    // Validate file type
    const validTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
      'text/plain',
    ];
    
    if (!validTypes.includes(file.type) && 
        !file.name.endsWith('.xlsx') && 
        !file.name.endsWith('.xls') && 
        !file.name.endsWith('.csv') &&
        !file.name.endsWith('.txt') &&
        !file.name.endsWith('.dat')) {
      toast({
        title: 'Invalid File Type',
        description: 'Please upload an Excel (.xlsx, .xls) or CSV (.csv, .txt, .dat) file.',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);

    try {
      console.log('Uploading file:', file.name);
      const response = await apiService.uploadFile(file);
      
      console.log('Upload response:', response.data);
      
      toast({
        title: 'Success',
        description: `File "${file.name}" uploaded successfully!`,
        variant: 'default',
      });

      // Call the success handler with the response data
      onUploadSuccess(response.data);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Failed to upload file. Please try again.';
      
      toast({
        title: 'Upload Failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv,.txt,.dat"
        onChange={handleFileChange}
        className="hidden"
        disabled={uploading}
      />
      
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-colors duration-200
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-400 hover:bg-gray-50'}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleButtonClick}
      >
        <div className="flex flex-col items-center space-y-4">
          <svg
            className="w-12 h-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          
          <div>
            <p className="text-lg font-semibold text-gray-900">
              {uploading ? 'Uploading...' : 'Drop file here or click to browse'}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Supports: Excel (.xlsx, .xls) and CSV (.csv, .txt, .dat) files
            </p>
          </div>

          <Button
            type="button"
            disabled={uploading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={(e) => {
              e.stopPropagation();
              handleButtonClick();
            }}
          >
            {uploading ? 'Uploading...' : 'Select File'}
          </Button>
        </div>
      </div>
    </div>
  );
};
