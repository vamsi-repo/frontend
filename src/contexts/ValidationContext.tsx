import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ErrorLocation {
  row: number;
  value: string;
  rule_failed: string;
  reason: string;
}

interface ValidationContextType {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  headers: string[];
  setHeaders: (headers: string[]) => void;
  selectedHeaders: string[];
  setSelectedHeaders: (headers: string[]) => void;
  validations: Record<string, string[]>;
  setValidations: (validations: Record<string, string[]>) => void;
  errorLocations: Record<string, ErrorLocation[]>;
  setErrorLocations: (locations: Record<string, ErrorLocation[]>) => void;
  dataRows: any[];
  setDataRows: (rows: any[]) => void;
}

const ValidationContext = createContext<ValidationContextType | undefined>(undefined);

export const ValidationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [headers, setHeaders] = useState<string[]>([]);
  const [selectedHeaders, setSelectedHeaders] = useState<string[]>([]);
  const [validations, setValidations] = useState<Record<string, string[]>>({});
  const [errorLocations, setErrorLocations] = useState<Record<string, ErrorLocation[]>>({});
  const [dataRows, setDataRows] = useState<any[]>([]);

  return (
    <ValidationContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        headers,
        setHeaders,
        selectedHeaders,
        setSelectedHeaders,
        validations,
        setValidations,
        errorLocations,
        setErrorLocations,
        dataRows,
        setDataRows,
      }}
    >
      {children}
    </ValidationContext.Provider>
  );
};

export const useValidation = () => {
  const context = useContext(ValidationContext);
  if (!context) {
    throw new Error('useValidation must be used within a ValidationProvider');
  }
  return context;
};
