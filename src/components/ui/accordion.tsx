import * as React from 'react';

interface AccordionContextType {
  value?: string;
  onValueChange?: (value: string) => void;
  type: 'single' | 'multiple';
}

const AccordionContext = React.createContext<AccordionContextType>({
  type: 'single',
});

interface AccordionProps {
  type: 'single' | 'multiple';
  collapsible?: boolean;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}

export const Accordion: React.FC<AccordionProps> = ({
  type,
  collapsible = false,
  defaultValue,
  value: controlledValue,
  onValueChange,
  className = '',
  children,
}) => {
  const [internalValue, setInternalValue] = React.useState<string>(defaultValue || '');
  
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  
  const handleValueChange = (newValue: string) => {
    if (onValueChange) {
      onValueChange(newValue);
    } else {
      setInternalValue(newValue);
    }
  };

  return (
    <AccordionContext.Provider value={{ value, onValueChange: handleValueChange, type }}>
      <div className={className}>{children}</div>
    </AccordionContext.Provider>
  );
};

interface AccordionItemProps {
  value: string;
  className?: string;
  children: React.ReactNode;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({ value, className = '', children }) => {
  const { value: currentValue } = React.useContext(AccordionContext);
  const isOpen = currentValue === value;

  return (
    <div className={`border-b border-gray-200 ${className}`} data-value={value} data-open={isOpen}>
      {children}
    </div>
  );
};

interface AccordionTriggerProps {
  className?: string;
  children: React.ReactNode;
}

export const AccordionTrigger: React.FC<AccordionTriggerProps> = ({ className = '', children }) => {
  const { onValueChange } = React.useContext(AccordionContext);
  const parentValue = React.useContext(AccordionItemContext);

  const handleClick = () => {
    if (onValueChange && parentValue) {
      onValueChange(parentValue);
    }
  };

  return (
    <button
      className={`flex w-full items-center justify-between py-4 px-2 text-left font-medium transition-all hover:underline ${className}`}
      onClick={handleClick}
      type="button"
    >
      {children}
      <svg
        className="h-4 w-4 shrink-0 transition-transform duration-200"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        style={{
          transform: 'rotate(0deg)',
        }}
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
};

const AccordionItemContext = React.createContext<string>('');

interface AccordionContentProps {
  className?: string;
  children: React.ReactNode;
}

export const AccordionContent: React.FC<AccordionContentProps> = ({ className = '', children }) => {
  const { value: currentValue } = React.useContext(AccordionContext);
  const [parentElement, setParentElement] = React.useState<HTMLElement | null>(null);
  const [parentValue, setParentValue] = React.useState<string>('');

  React.useEffect(() => {
    const findParent = (element: HTMLElement | null): HTMLElement | null => {
      if (!element) return null;
      if (element.dataset.value) return element;
      return findParent(element.parentElement);
    };

    const interval = setInterval(() => {
      const content = document.currentScript?.parentElement;
      if (content) {
        const parent = findParent(content.parentElement);
        if (parent && parent.dataset.value) {
          setParentElement(parent);
          setParentValue(parent.dataset.value);
          clearInterval(interval);
        }
      }
    }, 10);

    return () => clearInterval(interval);
  }, []);

  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (ref.current) {
      const parent = ref.current.closest('[data-value]') as HTMLElement;
      if (parent && parent.dataset.value) {
        setParentValue(parent.dataset.value);
      }
    }
  }, []);

  const isOpen = currentValue === parentValue;

  return (
    <AccordionItemContext.Provider value={parentValue}>
      <div
        ref={ref}
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className={`pb-4 pt-0 px-2 ${className}`}>{children}</div>
      </div>
    </AccordionItemContext.Provider>
  );
};
