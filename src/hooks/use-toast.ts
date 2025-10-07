import toast from 'react-hot-toast';

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive';
  duration?: number;
}

export const useToast = () => {
  const showToast = ({ title, description, variant = 'default', duration = 3000 }: ToastOptions) => {
    const message = title && description ? `${title}: ${description}` : title || description || '';
    
    if (variant === 'destructive') {
      toast.error(message, { duration });
    } else {
      toast.success(message, { duration });
    }
  };

  return {
    toast: showToast
  };
};

export { toast };
