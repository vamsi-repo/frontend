import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Card components
const Card = ({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) => (
  <div className={`bg-white rounded-lg border border-gray-200 ${className}`} onClick={onClick}>
    {children}
  </div>
);

const CardHeader = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-4 ${className}`}>
    {children}
  </div>
);

const CardContent = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-4 pb-4 ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <h3 className={`font-semibold ${className}`}>
    {children}
  </h3>
);

const UserDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // Fetch user details
        // const authResponse = await fetch('/api/auth/status', { credentials: 'include' });
        // if (authResponse.ok) {
        //   const data = await authResponse.json();
        //   if (data.success && data.user) {
        //     setUsername(data.user.first_name || data.user.email);
        //   }
        // }
        
        // For now, we'll set a placeholder
        setUsername('User');
      } catch (error) {
        console.error('Failed to load user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleCardClick = (flow: string) => {
    if (flow === 'rule-configuration') {
      navigate('/rule-configuration');
    } else if (flow === 'data-validation') {
      navigate('/data-validation');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <div className="flex-1 p-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-xl">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Keansa logo at top right */}
      <img
        src="/images/Keansa_Logo.png"
        alt="Keansa Logo"
        className="absolute top-6 right-8 w-20 h-20 z-20"
        style={{ objectFit: 'contain' }}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      
      {/* Fallback logo if image not found */}
      <div className="absolute top-6 right-8 w-20 h-20 z-20 bg-blue-600 rounded-lg flex items-center justify-center">
        <span className="text-white font-bold text-xl">K</span>
      </div>

      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Sync AI</h1>
          <p className="text-gray-600">Welcome back, {username}! Choose your workflow below.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8 max-w-2xl">
          {/* Rule Configuration Card */}
          <Card
            className="shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 border-l-4 border-blue-500"
            onClick={() => handleCardClick('rule-configuration')}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900 mb-1">
                    Rule Configuration
                  </CardTitle>
                  <p className="text-sm text-gray-500">Setup validation rules</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-gray-600 text-sm mb-4">
                Upload a file, select headers, and configure validation rules for your data processing workflow.
              </p>
              <div className="flex items-center text-blue-600 text-sm font-medium">
                <span>Configure Rules</span>
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </CardContent>
          </Card>

          {/* Data Validation Card */}
          <Card
            className="shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 border-l-4 border-green-500"
            onClick={() => handleCardClick('data-validation')}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900 mb-1">
                    Data Validation
                  </CardTitle>
                  <p className="text-sm text-gray-500">Validate your data files</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-gray-600 text-sm mb-4">
                Upload files for validation, review errors, apply corrections, and download the cleaned data.
              </p>
              <div className="flex items-center text-green-600 text-sm font-medium">
                <span>Start Validation</span>
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Info */}
        <div className="mt-12 bg-white rounded-lg shadow-sm p-6 max-w-2xl">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">How it works:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-blue-600 mb-2">1. Rule Configuration</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Upload sample file</li>
                <li>• Select relevant headers</li>
                <li>• Configure validation rules</li>
                <li>• Save configuration</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-green-600 mb-2">2. Data Validation</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Upload file for validation</li>
                <li>• Review validation errors</li>
                <li>• Apply corrections</li>
                <li>• Download clean data</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;