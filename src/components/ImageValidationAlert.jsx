import React from 'react';

const ImageValidationAlert = ({ validationResult, onDismiss, showDetails = false }) => {
  if (!validationResult) return null;

  const { safetyCheck, summary } = validationResult;

  const getStatusColor = (status) => {
    switch (status) {
      case 'valid': return 'text-green-600 bg-green-100 border-green-200';
      case 'invalid': return 'text-red-600 bg-red-100 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'valid': return 'fas fa-check-circle';
      case 'invalid': return 'fas fa-exclamation-triangle';
      case 'warning': return 'fas fa-exclamation-circle';
      default: return 'fas fa-info-circle';
    }
  };

  // Always hide validation banners now
  return null;

  return null;
};

export default ImageValidationAlert;
