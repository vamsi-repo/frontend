import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import React, { useEffect, useState, useRef } from 'react';
import '../drag-styles.css';

import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Input } from '../components/ui/input';
import { Progress } from '../components/ui/progress';
import { AlertCircle, Home, Download, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import * as apiService from '../services/api';

// Define TypeScript interfaces
interface TemplateResponse {
  sheets: { [key: string]: { headers: string[] } };
  file_name: string;
  file_path: string;
  sheet_name: string;
  has_existing_rules?: boolean;
  template_id: number;
  template_name: string;
}

interface ErrorLocation {
  row: number;
  value: string;
  rule_failed: string;
  reason: string;
}

interface Rule {
  rule_type_id: number;
  rule_name: string;
  description: string;
  parameters: any;
  is_custom: boolean;
}

const Validate: React.FC = () => {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  // State management
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [fetchingErrors, setFetchingErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sheetName, setSheetName] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [selectedHeaders, setSelectedHeaders] = useState<string[]>([]);
  const [validations, setValidations] = useState<Record<string, string[]>>({});
  const [errorLocations, setErrorLocations] = useState<Record<string, ErrorLocation[]>>({});
  const [dataRows, setDataRows] = useState<any[]>([]);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [corrections, setCorrections] = useState<Record<string, Record<string, string>>>({});
  const [hasExistingRules, setHasExistingRules] = useState<boolean>(false);
  const [hasFetchedCorrectionData, setHasFetchedCorrectionData] = useState<boolean>(false);
  const [correctedFilePath, setCorrectedFilePath] = useState<string | null>(null);
  const [fromRoute, setFromRoute] = useState<string | null>(null);
  const [errorRows, setErrorRows] = useState<any[]>([]);
  const [errorReasons, setErrorReasons] = useState<Record<string, string>>({});
  const initialFetchDone = useRef<boolean>(false);
  const [basicRules, setBasicRules] = useState<Rule[]>([]);
  const [customRules, setCustomRules] = useState<Rule[]>([]);
  
  const validationOptions = ['Required', 'Int', 'Float', 'Text', 'Email', 'Date', 'Boolean', 'Alphanumeric'];

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const from = query.get('from');
    setFromRoute(from);

    const fetchTemplate = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.getTemplate(Number(templateId), sheetName || 'Sheet1');
        const data = response.data as TemplateResponse;
        const actualSheetName = data.sheet_name;
        
        if (!actualSheetName || !data.sheets || !data.sheets[actualSheetName]) {
          throw new Error('Sheet data not found in the response.');
        }
        
        setSheetName(actualSheetName);
        setFileName(data.file_name);
        const fetchedHeaders = data.sheets[actualSheetName].headers;
        
        if (!fetchedHeaders || fetchedHeaders.length === 0) {
          throw new Error('No headers found in the file.');
        }
        
        setHeaders(fetchedHeaders);
        const step = query.get('step') ? parseInt(query.get('step')!) : (data.has_existing_rules ? 4 : 1);
        setCurrentStep(step);
        
        if (!initialFetchDone.current) {
          setHasExistingRules(data.has_existing_rules || false);
          initialFetchDone.current = true;
        }

        if (from === 'rule-configurations' && step === 3) {
          const rulesResponse = await apiService.getTemplateRules(Number(templateId));
          if (rulesResponse.data.success) {
            setSelectedHeaders(Object.keys(rulesResponse.data.rules));
            setValidations(rulesResponse.data.rules);
            setIsReviewMode(true);
          }
        }
      } catch (error: any) {
        setError(error.response?.data?.error || error.message || 'Failed to load template headers.');
        toast.error(error.response?.data?.error || error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplate();
  }, [templateId, sheetName, location.search]);

  useEffect(() => {
    const fetchRules = async () => {
      try {
        const response = await apiService.getRules();
        const allRules = response.data.rules || [];
        setBasicRules(allRules.filter((rule) => !rule.is_custom));
        setCustomRules(allRules.filter((rule) => rule.is_custom));
      } catch (error) {
        toast.error('Failed to load rules.');
      }
    };
    fetchRules();
  }, []);

  useEffect(() => {
    if (currentStep === 2 && selectedHeaders.length > 0) {
      const newValidations = { ...validations };
      selectedHeaders.forEach((header) => {
        if (!newValidations[header]) {
          newValidations[header] = ['Required'];
        } else if (!newValidations[header].includes('Required')) {
          newValidations[header] = ['Required', ...newValidations[header]];
        }
      });
      setValidations(newValidations);
    }
  }, [currentStep, selectedHeaders]);

  // Fetch errors when arriving at step 4 from data validation
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const from = query.get('from');
    
    // If coming from data-validations and at step 4+, fetch errors immediately
    if (from === 'data-validations' && !hasFetchedCorrectionData && currentStep >= 4) {
      setFetchingErrors(true);
      fetchCorrectionData().finally(() => {
        setFetchingErrors(false);
        setHasFetchedCorrectionData(true);
      });
    }
    // Original logic for rule configuration workflow
    else if (hasExistingRules && !hasFetchedCorrectionData && currentStep >= 4) {
      setFetchingErrors(true);
      fetchCorrectionData().finally(() => {
        setFetchingErrors(false);
        setHasFetchedCorrectionData(true);
      });
    }
  }, [hasExistingRules, hasFetchedCorrectionData, currentStep, location.search]);

  const fetchCorrectionData = async () => {
    try {
      const response = await apiService.dataValidationAPI.detectErrors();
      const newErrorLocations = response.data.error_cell_locations || {};
      const newDataRows = response.data.data_rows || [];

      const normalizedDataRows = newDataRows.map((row) => {
        const normalizedRow = { ...row };
        Object.keys(normalizedRow).forEach((key) => {
          if (normalizedRow[key] === null || normalizedRow[key] === 'NULL') {
            normalizedRow[key] = 'NULL';
          }
        });
        return normalizedRow;
      });

      setErrorLocations(newErrorLocations);
      setDataRows(normalizedDataRows);

      const reasons: Record<string, string> = {};
      Object.entries(newErrorLocations).forEach(([header, errors]) => {
        errors.forEach((error: ErrorLocation) => {
          const rowIndex = error.row - 1;
          if (rowIndex >= 0 && rowIndex < normalizedDataRows.length) {
            const rowKey = rowIndex.toString();
            if (!reasons[rowKey]) reasons[rowKey] = '';
            const reason =
              error.value === 'NULL' && error.rule_failed === 'Required' ? 'Contains No Data' : error.reason;
            reasons[rowKey] += `${header}: Rule "${error.rule_failed}" failed - ${reason}; `;
          }
        });
      });

      setErrorRows(normalizedDataRows);
      setErrorReasons(reasons);
    } catch (error: any) {
      console.error('Error fetching correction data:', error);
      toast.error(error.response?.data?.error || error.message);
      throw error;
    }
  };

  const validateRules = (): boolean => {
    for (const header of selectedHeaders) {
      const rules = validations[header] || [];
      if (!rules.includes('Required')) {
        toast.error("Each column must have the 'Required' rule selected.");
        return false;
      }
    }
    return true;
  };

  const handleStepSubmit = async (step: number, data: any, action: string = 'save') => {
    try {
      let response;
      switch (step) {
        case 1:
          response = await apiService.submitStepOne({
            headers: data?.headers || selectedHeaders,
            new_header_row: data?.new_header_row,
          });
          if (response.data.success) {
            setSelectedHeaders(data.headers);
            setCurrentStep(2);
            setIsReviewMode(false);
            navigate(`/validate/${templateId}?step=2${fromRoute ? `&from=${fromRoute}` : ''}`);
          }
          break;
        case 2:
          if (action === 'review' && !validateRules()) return;
          response = await apiService.submitStepTwo({
            validations: data?.validations || validations,
            action: action,
          });
          if (response.data.success) {
            if (action === 'save') {
              toast.success('Rules saved successfully');
              navigate(fromRoute === 'rule-configurations' ? '/rule-configurations' : '/dashboard');
            } else if (action === 'review') {
              toast.success('Validation rules saved. Moving to review.');
              setCurrentStep(3);
              setIsReviewMode(true);
              navigate(`/validate/${templateId}?step=3${fromRoute ? `&from=${fromRoute}` : ''}`);
            }
          }
          break;
        default:
          throw new Error(`Invalid step: ${step}`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || `Failed to complete step ${step}.`);
    }
  };

  const handleValidateExisting = async () => {
    try {
      const response = await apiService.saveExistingTemplateCorrections(Number(templateId), corrections);
      if (!response.data.corrected_file_path) throw new Error('No corrected file path returned.');
      toast.success('Corrections saved successfully');
      setCorrectedFilePath(response.data.corrected_file_path);
      return response.data.corrected_file_path;
    } catch (error: any) {
      toast.error(error.response?.data?.error || error.message);
      throw error;
    }
  };

  const handleValidationChange = (header: string, rule: string, checked: boolean) => {
    const newValidations = { ...validations };
    if (!newValidations[header]) newValidations[header] = ['Required'];

    if (checked) {
      newValidations[header].push(rule);
    } else if (rule !== 'Required') {
      newValidations[header] = newValidations[header].filter((r) => r !== rule);
      if (!newValidations[header].includes('Required')) {
        newValidations[header].unshift('Required');
      }
    } else {
      toast.error("'Required' rule cannot be removed.");
      return;
    }
    setValidations(newValidations);
  };

  const handleCorrectionChange = (header: string, row: number, value: string) => {
    setCorrections((prev) => {
      const newCorrections = { ...prev };
      if (!newCorrections[header]) newCorrections[header] = {};
      newCorrections[header][row.toString()] = value;
      return newCorrections;
    });
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    const header = destination.droppableId.replace('applied-', '');
    const isAppliedDroppable = destination.droppableId.startsWith('applied-');
    const isAvailableDroppable = source.droppableId === 'available-rules';

    if (isAppliedDroppable && isAvailableDroppable) {
      const ruleObj = [...basicRules, ...customRules][source.index];
      const rule = ruleObj.rule_name;
      handleValidationChange(header, rule, true);
    } else if (isAppliedDroppable && source.droppableId === destination.droppableId) {
      const newRules = [...(validations[header] || []).filter((r) => r !== 'Required')];
      const [reorderedRule] = newRules.splice(source.index, 1);
      newRules.splice(destination.index, 0, reorderedRule);
      setValidations({ ...validations, [header]: ['Required', ...newRules] });
    } else if (source.droppableId.startsWith('applied-') && destination.droppableId === 'available-rules') {
      const sourceHeader = source.droppableId.replace('applied-', '');
      const rule = (validations[sourceHeader] || []).filter((r) => r !== 'Required')[source.index];
      if (rule) {
        handleValidationChange(sourceHeader, rule, false);
      }
    }
  };

  const validateInput = (header: string, value: string): boolean => {
    const rules = validations[header] || [];
    let isValid = true;
    let errorMessage = '';

    rules.forEach((rule) => {
      if (!isValid) return;
      const customRule = customRules.find((r) => r.rule_name === rule);
      if (customRule) {
        const { logic, base_rules } = customRule.parameters;
        let valid = logic === 'OR' ? false : true;
        base_rules.forEach((baseRule: string) => {
          let baseValid = true;
          switch (baseRule) {
            case 'Required':
              if (!value || value.trim() === '' || value === 'NULL') {
                baseValid = false;
                errorMessage = 'Value is required';
              }
              break;
            case 'Int':
              if (value && !/^-?\d+$/.test(value)) {
                baseValid = false;
                errorMessage = 'Value must be an integer';
              }
              break;
            case 'Float':
              if (value && !/^-?\d*\.?\d+$/.test(value)) {
                baseValid = false;
                errorMessage = 'Value must be a number (integer or decimal)';
              }
              break;
            case 'Email':
              const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
              if (value && !emailRegex.test(value)) {
                baseValid = false;
                errorMessage = 'Invalid email format';
              }
              break;
            case 'Date':
              const dateFormats = ['\\d{2}-\\d{2}-\\d{4}', '\\d{2}/\\d{2}/\\d{4}', '\\d{4}-\\d{2}-\\d{2}'];
              const dateRegex = new RegExp(`^(${dateFormats.join('|')})$`);
              if (value && !dateRegex.test(value)) {
                baseValid = false;
                errorMessage = 'Invalid date format (e.g., DD-MM-YYYY)';
              }
              break;
            case 'Text':
              const hasSpecial = /[^a-zA-Z\s"()]/g.test(value);
              if (value && hasSpecial) {
                baseValid = false;
                errorMessage = 'Only letters, spaces, quotes, and parentheses are allowed';
              }
              break;
            case 'Boolean':
              if (value && !/^(true|false|0|1)$/i.test(value)) {
                baseValid = false;
                errorMessage = 'Value must be a boolean (true/false or 0/1)';
              }
              break;
            case 'Alphanumeric':
              if (value && !/^[a-zA-Z0-9]+$/.test(value)) {
                baseValid = false;
                errorMessage = `Only alphanumeric characters are allowed; found invalid characters: ${value.replace(/[a-zA-Z0-9]/g, '')}`;
              }
              break;
          }
          if (logic === 'AND') {
            isValid = isValid && baseValid;
          } else {
            isValid = isValid || baseValid;
          }
        });
        if (!isValid && !errorMessage) {
          errorMessage = `Failed custom rule ${customRule.rule_name}`;
        }
      } else {
        switch (rule) {
          case 'Required':
            if (!value || value.trim() === '' || value === 'NULL') {
              isValid = false;
              errorMessage = 'Value is required';
            }
            break;
          case 'Int':
            if (value && !/^-?\d+$/.test(value)) {
              isValid = false;
              errorMessage = 'Value must be an integer';
            }
            break;
          case 'Float':
            if (value && !/^-?\d*\.?\d+$/.test(value)) {
              isValid = false;
              errorMessage = 'Value must be a number (integer or decimal)';
            }
            break;
          case 'Email':
            const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
            if (value && !emailRegex.test(value)) {
              isValid = false;
              errorMessage = 'Invalid email format';
            }
            break;
          case 'Date':
            const dateFormats = ['\\d{2}-\\d{2}-\\d{4}', '\\d{2}/\\d{2}/\\d{4}', '\\d{4}-\\d{2}-\\d{2}'];
            const dateRegex = new RegExp(`^(${dateFormats.join('|')})$`);
            if (value && !dateRegex.test(value)) {
              isValid = false;
              errorMessage = 'Invalid date format (e.g., DD-MM-YYYY)';
            }
            break;
          case 'Text':
            const hasSpecial = /[^a-zA-Z\s"()]/g.test(value);
            if (value && hasSpecial) {
              isValid = false;
              errorMessage = 'Only letters, spaces, quotes, and parentheses are allowed';
            }
            break;
          case 'Boolean':
            if (value && !/^(true|false|0|1)$/i.test(value)) {
              isValid = false;
              errorMessage = 'Value must be a boolean (true/false or 0/1)';
            }
            break;
          case 'Alphanumeric':
            if (value && !/^[a-zA-Z0-9]+$/.test(value)) {
              isValid = false;
              errorMessage = `Only alphanumeric characters are allowed; found invalid characters: ${value.replace(/[a-zA-Z0-9]/g, '')}`;
            }
            break;
        }
      }
    });

    if (!isValid) {
      toast.error(errorMessage);
    }

    return isValid;
  };

  const handleDownload = async () => {
    try {
      let filePath = correctedFilePath;
      if (!filePath) {
        filePath = await handleValidateExisting();
        if (!filePath) throw new Error('Failed to generate corrected file.');
        setCorrectedFilePath(filePath);
      }
      apiService.downloadFile(filePath);
      toast.success('File download initiated.');
      if (fromRoute === 'data-validations') {
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to download corrected file.');
    }
  };

  const handleSaveAndReview = async () => {
    try {
      const filePath = await handleValidateExisting();
      if (!filePath) throw new Error('Failed to save corrections.');
      setCorrectedFilePath(filePath);
      setCurrentStep(6);
      navigate(`/validate/${templateId}?step=6${fromRoute ? `&from=${fromRoute}` : ''}`);
      toast.success('Corrections saved. Moving to review.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save corrections.');
    }
  };

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    window.location.reload();
  };

  // Define steps based on route
  const steps = fromRoute === 'rule-configurations'
    ? [
        { step: 1, label: 'Select Column Headers' },
        { step: 2, label: 'Configure Rules' },
        { step: 3, label: 'Review Configured Rules' },
      ]
    : [
        { step: 1, label: 'Step 1 - Select Column Headers' },
        { step: 2, label: 'Step 2 - Configure Rules' },
        { step: 3, label: 'Step 3 - Review Configured Rules' },
        { step: 4, label: 'Step 1 - Error Detection' },
        { step: 5, label: 'Step 2 - Error Correction' },
        { step: 6, label: 'Step 3 - Review and Finalization' },
      ];

  // Display steps for progress bar
  const displaySteps = fromRoute === 'rule-configurations'
    ? [
        { step: 1, label: 'Select Column Headers' },
        { step: 2, label: 'Configure Rules' },
        { step: 3, label: 'Review Configured Rules' },
      ]
    : currentStep <= 3
    ? [
        { step: 1, label: 'Select Column Headers' },
        { step: 2, label: 'Configure Rules' },
        { step: 3, label: 'Review Configured Rules' },
      ]
    : [
        { step: 4, label: 'Step 1 - Error Detection' },
        { step: 5, label: 'Step 2 - Error Correction' },
        { step: 6, label: 'Step 3 - Review and Finalization' },
      ];

  const adjustedStep = fromRoute !== 'rule-configurations' && currentStep >= 4 ? currentStep - 3 : currentStep;
  const totalSteps = displaySteps.length;
  const progress = (adjustedStep / totalSteps) * 100;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading headers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-6 bg-white rounded-lg shadow-lg border border-gray-200">
          <div className="flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-red-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-800">Error</h2>
          </div>
          <p className="text-red-600 mb-4">{error}</p>
          <p className="text-sm text-gray-600 mb-4">
            Please ensure your file has a valid sheet with headers.
          </p>
          <div className="flex justify-center gap-4">
            <Button
              className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              onClick={handleRetry}
            >
              Retry
            </Button>
            <Button
              className="bg-gray-600 hover:bg-gray-700 text-white transition-colors"
              onClick={() => navigate(fromRoute === 'rule-configurations' ? '/rule-configurations' : '/dashboard')}
            >
              Back to {fromRoute === 'rule-configurations' ? 'Rule Configurations' : 'Dashboard'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex-1 p-8">
        <Card className="shadow-xl border border-gray-200 rounded-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200">
            <CardTitle className="text-2xl font-bold text-blue-800">
              {fromRoute === 'rule-configurations'
                ? `Configure File - Step ${currentStep}`
                : `Data Validation - ${displaySteps[adjustedStep - 1]?.label || 'Unknown'}`}
            </CardTitle>
            <Button
              variant="outline"
              onClick={() => navigate(fromRoute === 'rule-configurations' ? '/rule-configurations' : '/dashboard')}
              className="flex items-center space-x-2 mt-2 w-fit"
            >
              <Home className="h-5 w-5" />
              <span>{fromRoute === 'rule-configurations' ? 'Rule Configurations' : 'Home'}</span>
            </Button>
          </CardHeader>
          <CardContent className="p-6">
            <div className="mt-4">
              <Progress value={progress} className="w-full h-2 bg-gray-200" />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                {displaySteps.map((s) => (
                  <span
                    key={s.step}
                    className={`font-medium ${s.step === currentStep ? 'text-blue-600' : 'text-gray-500'}`}
                  >
                    {s.label}
                  </span>
                ))}
              </div>
            </div>

            {/* RULE CONFIGURATION STEPS (1-3) */}
            {fromRoute === 'rule-configurations' ? (
              <>
                {currentStep === 1 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Step 1: Select Column Headers</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Select Column Headers to configure Rules for Error Correction from "{fileName}":
                    </p>
                    {headers.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">Select</TableHead>
                            <TableHead>Header</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {headers.map((header, index) => (
                            <TableRow key={index} className="hover:bg-gray-100 transition-colors">
                              <TableCell>
                                <input
                                  type="checkbox"
                                  value={header}
                                  checked={selectedHeaders.includes(header)}
                                  onChange={(e) => {
                                    const newHeaders = e.target.checked
                                      ? [...selectedHeaders, header]
                                      : selectedHeaders.filter((h) => h !== header);
                                    setSelectedHeaders(newHeaders);
                                  }}
                                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                              </TableCell>
                              <TableCell className="text-gray-800">{header}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-red-600">No headers available to display.</p>
                    )}
                    <Button
                      className="mt-4 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      onClick={() => handleStepSubmit(1, { headers: selectedHeaders })}
                      disabled={selectedHeaders.length === 0}
                    >
                      Next
                    </Button>
                  </div>
                )}

                {currentStep === 2 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Step 2: Configure Rules</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Drag and drop one data type rule from the left to apply it to each column header in "{fileName}". Click the 'X' to delete a data type rule. The 'Required' rule is automatically applied and cannot be removed.
                    </p>
                    <DragDropContext onDragEnd={onDragEnd}>
                      <div className="flex space-x-6">
                        <div className="w-1/4">
                          <h5 className="text-sm font-semibold text-gray-600 mb-2">Generic Rules</h5>
                          <Droppable droppableId="available-rules">
                            {(provided) => (
                              <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                className="bg-gray-100 p-4 rounded-lg min-h-[400px] max-h-[600px] overflow-y-auto"
                              >
                                {[...basicRules, ...customRules].map((rule, index) => (
                                  <Draggable key={rule.rule_name} draggableId={rule.rule_name} index={index}>
                                    {(provided) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className="bg-white p-2 mb-2 rounded shadow-sm border border-gray-200 cursor-move text-center"
                                      >
                                        {rule.rule_name} {rule.is_custom && '(Custom)'}
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                                {provided.placeholder}
                              </div>
                            )}
                          </Droppable>
                          <Button
                            variant="outline"
                            className="mt-2 w-full"
                            onClick={() => navigate('/rules-management')}
                          >
                            + Add New Custom Rule
                          </Button>
                        </div>
                        <div className="w-3/4">
                          <h5 className="text-sm font-semibold text-gray-600 mb-2">Apply Rules to Headers</h5>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                {selectedHeaders.map((header, index) => (
                                  <TableHead key={index} className="text-center">{header}</TableHead>
                                ))}
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              <TableRow>
                                {selectedHeaders.map((header, index) => (
                                  <TableCell key={index} className="p-2">
                                    <Droppable droppableId={`applied-${header}`}>
                                      {(provided) => (
                                        <div
                                          {...provided.droppableProps}
                                          ref={provided.innerRef}
                                          className="bg-blue-50 p-2 rounded min-h-[100px] max-h-[200px] overflow-y-auto"
                                        >
                                          <div className="bg-blue-100 p-2 mb-1 rounded shadow-sm border border-blue-200 text-center">
                                            Required
                                          </div>
                                          {(validations[header] || []).filter((r) => r !== 'Required').map((rule, ruleIndex) => (
                                            <Draggable key={`${header}-${rule}`} draggableId={`${header}-${rule}`} index={ruleIndex}>
                                              {(provided) => (
                                                <div
                                                  ref={provided.innerRef}
                                                  {...provided.draggableProps}
                                                  {...provided.dragHandleProps}
                                                  className="bg-blue-100 p-2 mb-1 rounded shadow-sm border border-blue-200 flex items-center justify-between"
                                                >
                                                  <span>{rule}</span>
                                                  <button
                                                    onClick={() => handleValidationChange(header, rule, false)}
                                                    className="text-red-500 hover:text-red-700 text-sm font-bold"
                                                    title="Delete rule"
                                                  >
                                                    X
                                                  </button>
                                                </div>
                                              )}
                                            </Draggable>
                                          ))}
                                          {provided.placeholder}
                                        </div>
                                      )}
                                    </Droppable>
                                  </TableCell>
                                ))}
                              </TableRow>
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </DragDropContext>
                    <div className="mt-4 flex space-x-4">
                      <Button
                        variant="outline"
                        className="border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
                        onClick={() => {
                          setCurrentStep(1);
                          setIsReviewMode(false);
                          navigate(`/validate/${templateId}?step=1${fromRoute ? `&from=${fromRoute}` : ''}`);
                        }}
                      >
                        <ArrowLeft className="h-5 w-5 mr-2" />
                        Back
                      </Button>
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        onClick={() => handleStepSubmit(2, { validations }, 'review')}
                      >
                        Save and Review
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Step 3: Review Configured Rules</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Review the rule Configurations applied to the selected headers for "{fileName}":
                    </p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Header</TableHead>
                          {validationOptions.map((rule) => (
                            <TableHead key={rule}>{rule}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedHeaders.map((header) => (
                          <TableRow key={header}>
                            <TableCell className="text-gray-800">{header}</TableCell>
                            {validationOptions.map((rule) => (
                              <TableCell key={rule}>
                                <input
                                  type="checkbox"
                                  checked={validations[header]?.includes(rule) || false}
                                  disabled={true}
                                  className="h-4 w-4 text-black focus:ring-black border-black rounded"
                                />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <div className="mt-4 flex space-x-4">
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        onClick={() => {
                          setCurrentStep(2);
                          setIsReviewMode(false);
                          navigate(`/validate/${templateId}?step=2${fromRoute ? `&from=${fromRoute}` : ''}`);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        onClick={() => handleStepSubmit(2, { validations }, 'save')}
                      >
                        Finish
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* DATA VALIDATION STEPS (4-6) */}
                {currentStep === 4 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Step 1 - Error Detection</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      The following rows contain errors based on the configured validation rules for "{fileName}":
                    </p>
                    {fetchingErrors ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        <p className="ml-2 text-gray-600">Fetching errors...</p>
                      </div>
                    ) : dataRows.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Row</TableHead>
                            {headers.map((header, index) => (
                              <TableHead key={index}>{header}</TableHead>
                            ))}
                            <TableHead>Reason</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dataRows.map((row, rowIndex) => {
                            const rowKey = rowIndex.toString();
                            const hasErrors = Object.keys(errorReasons).includes(rowKey);
                            if (!hasErrors) return null;
                            return (
                              <TableRow key={rowIndex}>
                                <TableCell>{rowIndex + 1}</TableCell>
                                {headers.map((header, colIndex) => {
                                  const hasError = errorLocations[header]?.some(
                                    (err: ErrorLocation) => err.row === rowIndex + 1
                                  );
                                  return (
                                    <TableCell
                                      key={colIndex}
                                      className={hasError ? 'bg-red-100 text-red-600' : ''}
                                    >
                                      {row[header] === null || row[header] === undefined || row[header] === '' || row[header] === 'NULL'
                                        ? 'NULL'
                                        : row[header]}
                                    </TableCell>
                                  );
                                })}
                                <TableCell>{errorReasons[rowKey] || ''}</TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-green-600">No errors found in your file.</p>
                    )}
                    <div className="mt-4 flex space-x-4">
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        onClick={() => {
                          setCurrentStep(5);
                          navigate(`/validate/${templateId}?step=5${fromRoute ? `&from=${fromRoute}` : ''}`);
                        }}
                        disabled={Object.keys(errorReasons).length === 0 || fetchingErrors}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 5 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Step 2 - Error Correction</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Correct the errors in the following rows for "{fileName}":
                    </p>
                    {dataRows.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Row</TableHead>
                            {headers.map((header, index) => (
                              <TableHead key={index}>{header}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dataRows.map((row, rowIndex) => {
                            const rowKey = rowIndex.toString();
                            const hasErrors = Object.keys(errorReasons).includes(rowKey);
                            if (!hasErrors) return null;
                            return (
                              <TableRow key={rowIndex}>
                                <TableCell>{rowIndex + 1}</TableCell>
                                {headers.map((header, colIndex) => {
                                  const error = errorLocations[header]?.find(
                                    (err: ErrorLocation) => err.row === rowIndex + 1
                                  );
                                  const hasError = !!error;
                                  const displayValue = error ? error.value : (row[header] || 'NULL');
                                  return (
                                    <TableCell
                                      key={colIndex}
                                      className={hasError ? 'bg-red-100 text-red-600' : ''}
                                    >
                                      {hasError ? (
                                        <Input
                                          type="text"
                                          defaultValue={corrections[header]?.[rowIndex.toString()] || (displayValue === 'NULL' ? '' : displayValue)}
                                          onChange={(e) => {
                                            if (validateInput(header, e.target.value)) {
                                              handleCorrectionChange(header, rowIndex, e.target.value);
                                            }
                                          }}
                                          placeholder={displayValue === 'NULL' ? 'Enter value' : undefined}
                                          className="border rounded p-2 focus:ring-blue-500 focus:border-blue-500 w-full"
                                        />
                                      ) : (
                                        displayValue
                                      )}
                                    </TableCell>
                                  );
                                })}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-green-600">No errors to correct.</p>
                    )}
                    <div className="mt-4 flex space-x-4">
                      <Button
                        variant="outline"
                        className="border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
                        onClick={() => {
                          setCurrentStep(4);
                          navigate(`/validate/${templateId}?step=4${fromRoute ? `&from=${fromRoute}` : ''}`);
                        }}
                      >
                        <ArrowLeft className="h-5 w-5 mr-2" />
                        Back
                      </Button>
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        onClick={handleSaveAndReview}
                      >
                        Save and Review
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 6 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-700">Step 3 - Review and Finalization</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Review the corrected data for "{fileName}". Corrected cells are highlighted in green.
                    </p>
                    {dataRows.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Row</TableHead>
                            {headers.map((header, index) => (
                              <TableHead key={index}>{header}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dataRows.map((row, rowIndex) => {
                            const rowKey = rowIndex.toString();
                            const hasErrors = Object.keys(errorReasons).includes(rowKey);
                            if (!hasErrors) return null;
                            return (
                              <TableRow key={rowIndex}>
                                <TableCell>{rowIndex + 1}</TableCell>
                                {headers.map((header, colIndex) => {
                                  const hasError = errorLocations[header]?.some(
                                    (err: ErrorLocation) => err.row === rowIndex + 1
                                  );
                                  const correctedValue = corrections[header]?.[rowIndex.toString()];
                                  const displayValue = correctedValue !== undefined ? correctedValue : (row[header] || 'NULL');
                                  return (
                                    <TableCell
                                      key={colIndex}
                                      className={hasError && correctedValue !== undefined ? 'bg-green-100 font-semibold' : ''}
                                    >
                                      {displayValue}
                                      {hasError && (
                                        <div className="text-xs text-gray-500 mt-1">
                                          Original: {row[header] === null || row[header] === undefined || row[header] === '' || row[header] === 'NULL'
                                            ? 'NULL'
                                            : row[header]}
                                        </div>
                                      )}
                                    </TableCell>
                                  );
                                })}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-green-600">No corrections to review.</p>
                    )}
                    <div className="mt-4 flex space-x-4">
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        onClick={() => {
                          setCurrentStep(5);
                          navigate(`/validate/${templateId}?step=5${fromRoute ? `&from=${fromRoute}` : ''}`);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        onClick={async () => {
                          try {
                            await handleValidateExisting();
                            navigate('/dashboard');
                          } catch (error: any) {
                            toast.error(error.message || 'Failed to save corrections.');
                          }
                        }}
                      >
                        Finish
                      </Button>
                      <Button
                        className="bg-green-600 hover:bg-green-700 text-white transition-colors"
                        onClick={handleDownload}
                        disabled={!correctedFilePath}
                      >
                        <Download className="h-5 w-5 mr-2" />
                        Download Corrected File
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Validate;
