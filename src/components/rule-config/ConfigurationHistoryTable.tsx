import React, { useEffect, useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import toast from 'react-hot-toast';
import { ruleConfigAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';

interface ConfigurationHistoryItem {
  template_id: string;
  template_name: string;
  file_name: string;
  status: string;
  configured_date: string;
  updated_date: string;
  column_count: number;
  rule_count: number;
}

const ConfigurationHistoryTable = () => {
  const [history, setHistory] = useState<ConfigurationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      console.log('📊 Fetching configuration history...');
      const response = await ruleConfigAPI.getHistory();
      console.log('✅ Configuration history loaded:', response.data);
      
      // Backend returns templates in different possible structures
      const templates = response.data.history || response.data.templates || response.data || [];
      console.log('📋 Parsed templates:', templates);
      
      // Log first template to see field names
      if (templates.length > 0) {
        console.log('🔍 First template structure:', templates[0]);
        console.log('🔍 Available fields:', Object.keys(templates[0]));
      }
      
      setHistory(templates);
    } catch (error: any) {
      console.error('❌ Failed to fetch history:', error);
      toast.error('Failed to load configuration history');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (templateId: string) => {
    console.log('🔄 Updating template:', templateId);
    // Navigate to validation page with the template ID to review/update rules
    navigate(`/validate/${templateId}?step=3&from=rule-configurations`);
  };

  const handleDelete = async (templateId: string, templateName: string) => {
    if (!confirm(`Are you sure you want to delete the configuration for "${templateName}"? This action cannot be undone.`)) {
      return;
    }

    setDeleting(templateId);
    try {
      console.log('🗑️ Deleting template:', templateId);
      await ruleConfigAPI.deleteTemplate(templateId);
      console.log('✅ Template deleted successfully');
      toast.success('Template deleted successfully');
      
      // Refresh history
      await fetchHistory();
    } catch (error: any) {
      console.error('❌ Failed to delete template:', error);
      const errorMessage = error.response?.data?.error || 'Failed to delete template';
      toast.error(errorMessage);
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      'ACTIVE': 'bg-green-100 text-green-800',
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'INACTIVE': 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <Card className="shadow-md mt-6">
        <CardHeader>
          <CardTitle className="text-gray-900">Configuration History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading configuration history...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-md mt-6">
      <CardHeader>
        <CardTitle className="text-gray-900">Configuration History</CardTitle>
        <p className="text-sm text-gray-600">All your configured file templates</p>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <div className="text-center py-8">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-gray-600">No configured templates yet</p>
            <p className="text-sm text-gray-500 mt-2">Upload a file above to create your first template configuration</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Template Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    File Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Configured Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rules
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {history.map((item) => {
                  // Log each item to see its actual structure
                  console.log('📄 Template item structure:', item);
                  
                  // Handle different possible field names from backend
                  const templateName = item.template_name || item.name || item.Template_Name || 'Unknown Template';
                  const fileName = item.file_name || item.filename || item.File_Name || item.original_filename || 'Unknown File';
                  const configuredDate = item.updated_date || item.configured_date || item.created_at || item.CreatedDate || '';
                  const ruleCount = item.rule_count || item.rules_count || item.RuleCount || 0;
                  const columnCount = item.column_count || item.columns_count || item.ColumnCount || 0;
                  const status = item.status || item.Status || 'ACTIVE';
                  const templateId = item.template_id || item.id || item.Template_ID || '';
                  
                  return (
                  <tr key={templateId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{templateName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{fileName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{formatDate(configuredDate)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <span className="font-semibold">{ruleCount}</span> rules on{' '}
                        <span className="font-semibold">{columnCount}</span> columns
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <Button
                        onClick={() => handleUpdate(templateId)}
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Update
                      </Button>
                      <Button
                        onClick={() => handleDelete(templateId, templateName)}
                        size="sm"
                        variant="destructive"
                        disabled={deleting === templateId}
                      >
                        {deleting === templateId ? (
                          <span className="flex items-center">
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Deleting...
                          </span>
                        ) : (
                          'Delete'
                        )}
                      </Button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ConfigurationHistoryTable;
