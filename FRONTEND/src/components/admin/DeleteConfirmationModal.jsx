import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

const DeleteConfirmationModal = ({ 
  title,
  message,
  isOpen,
  isLoading,
  onConfirm,
  onCancel,
  itemName,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg shadow-lg max-w-md w-full animate-scale-in">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-lg font-semibold flex items-center text-red-500">
            <AlertTriangle className="mr-2" size={20} />
            {title}
          </h3>
          <button
            onClick={onCancel}
            className="text-muted-foreground hover:text-foreground"
            disabled={isLoading}
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="p-4">
          <p className="mb-2">{message}</p>
          {itemName && (
            <p className="font-semibold">"{itemName}"</p>
          )}
        </div>
        
        <div className="flex justify-end space-x-3 p-4 pt-0">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-md border border-border hover:bg-muted transition-colors"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
