import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import Sidebar from '../components/Sidebar';
import { ArrowRightOnRectangleIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { ruleConfigAPI } from '../services/api';
import ConfigurationHistoryTable from '../components/rule-config/ConfigurationHistoryTable';
import axios from 'axios';

const RuleConfigurations = () => {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [user, setUser] = useState<any>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/auth/me', {
        withCredentials: true
      });
      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/logout', {}, {
        withCredentials: true
      });
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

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
      toast.error('Please upload an Excel (.xlsx, .xls) or CSV file.');
      return;
    }

    setUploading(true);

    try {
      console.log('📤 Uploading file for rule configuration:', file.name);
      
      const response = await ruleConfigAPI.uploadFile(file);
      
      console.log('✅ Upload response:', response.data);
      
      toast.success(`File "${file.name}" uploaded successfully!`);

      const templateId = response.data.template_id;
      if (response.data.has_existing_rules) {
        // If rules already exist, go to Step 3 (review)
        console.log('📋 Template already configured, redirecting to review step');
        navigate(`/validate/${templateId}?step=3&from=rule-configurations`);
      } else {
        // Start from Step 1 (select headers)
        console.log('🆕 New template, starting from header selection');
        navigate(`/validate/${templateId}?step=1&from=rule-configurations`);
      }
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('❌ Upload error:', error);
      
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Failed to upload file. Please try again.';
      
      toast.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const openFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar 
        userRole={user?.role}
        userName={user?.first_name || user?.email?.split('@')[0] || 'User'}
      />
      
      <div className="flex-1 flex flex-col">
        {/* Top Bar with User Info and Logout */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-end items-center">
          <div className="flex items-center space-x-4">
            {/* User Info */}
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  {user?.first_name || user?.email?.split('@')[0] || 'User'}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user?.role || 'User'}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                <UserCircleIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all"
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
              Logout
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-8">
          <div className="space-y-6">
            {/* Card 1: Upload New Template */}
            <Card className="shadow-md border border-gray-200">
              <CardHeader className="border-b border-gray-200">
                <CardTitle className="text-xl font-bold text-gray-900">Upload New Template</CardTitle>
                <p className="text-sm text-gray-600 mt-1">Upload an Excel or CSV file to start the validation process</p>
              </CardHeader>
              <CardContent className="p-6">
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.txt,.dat"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  disabled={uploading}
                />
                
                {/* File Upload Zone */}
                <div
                  className={`
                    border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
                    transition-all duration-200
                    ${dragActive ? 'border-blue-500 bg-blue-50 scale-[1.02]' : 'border-gray-300 bg-white'}
                    ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-400 hover:bg-gray-50'}
                  `}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={openFilePicker}
                  role="button"
                  tabIndex={0}
                  aria-label="Upload file"
                >
                  <div className="flex flex-col items-center space-y-4">
                    {/* Upload icon */}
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
                      <p className="text-lg font-semibold text-gray-900 mb-2">
                        {uploading ? 'Uploading...' : 'Drop file here or click to browse'}
                      </p>
                      <p className="text-sm text-gray-600">
                        Supports: Excel (.xlsx, .xls) and CSV (.csv, .txt, .dat) files
                      </p>
                    </div>

                    <Button
                      type="button"
                      disabled={uploading}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        openFilePicker();
                      }}
                    >
                      {uploading ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Uploading...
                        </span>
                      ) : (
                        'Select File'
                      )}
                    </Button>
                  </div>
                </div>

                {uploading && (
                  <div className="mt-4 text-center text-gray-600">
                    <p>Processing your file...</p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Card 2: Configuration History Table */}
            <ConfigurationHistoryTable />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RuleConfigurations;
