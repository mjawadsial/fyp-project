import { useState, useCallback } from 'react';
import imageValidationService from '../services/imageValidationService';


export const useImageValidation = () => {
  const [validating, setValidating] = useState(false);
  const [validationResults, setValidationResults] = useState({});
  const [errors, setErrors] = useState([]);

  
  const validateImage = useCallback(async (imageFile, context = 'general') => {
    if (!imageFile) return null;

    setValidating(true);
    setErrors([]);

    try {
      const result = await imageValidationService.validateImage(imageFile, context);
      const safetyCheck = imageValidationService.isImageSafe(result, context);
      
      const validationResult = {
        ...result,
        safetyCheck,
        summary: imageValidationService.getValidationSummary(result)
      };

      setValidationResults(prev => ({
        ...prev,
        [imageFile.name]: validationResult
      }));

      return validationResult;
    } catch (error) {
      console.error('Image validation error:', error);
      setErrors(prev => [...prev, error.message]);
      return null;
    } finally {
      setValidating(false);
    }
  }, []);

  
  const validateImages = useCallback(async (imageFiles, context = 'general') => {
    if (!imageFiles || imageFiles.length === 0) return [];

    setValidating(true);
    setErrors([]);

    try {
      const results = await imageValidationService.validateImages(imageFiles, context);
      
      const validationResults = results.map((result, index) => {
        const safetyCheck = imageValidationService.isImageSafe(result, context);
        return {
          ...result,
          safetyCheck,
          summary: imageValidationService.getValidationSummary(result),
          fileName: imageFiles[index].name
        };
      });

      const resultsMap = {};
      validationResults.forEach((result, index) => {
        resultsMap[imageFiles[index].name] = result;
      });
      setValidationResults(prev => ({ ...prev, ...resultsMap }));

      return validationResults;
    } catch (error) {
      console.error('Batch image validation error:', error);
      setErrors(prev => [...prev, error.message]);
      return [];
    } finally {
      setValidating(false);
    }
  }, []);

  
  const clearResults = useCallback(() => {
    setValidationResults({});
    setErrors([]);
  }, []);

  
  const getResult = useCallback((fileName) => {
    return validationResults[fileName] || null;
  }, [validationResults]);

  
  const hasUnsafeImages = useCallback(() => {
    return Object.values(validationResults).some(result => 
      result && !result.safetyCheck.isSafe
    );
  }, [validationResults]);

  
  const getUnsafeImages = useCallback(() => {
    return Object.values(validationResults).filter(result => 
      result && !result.safetyCheck.isSafe
    );
  }, [validationResults]);

  
  const getSummary = useCallback(() => {
    const results = Object.values(validationResults);
    const total = results.length;
    const safe = results.filter(r => r && r.safetyCheck.isSafe).length;
    const unsafe = total - safe;
    const nsfwDetected = results.filter(r => r && r.nsfw.detected).length;
    const tamperingDetected = results.filter(r => r && r.tampering.detected).length;

    return {
      total,
      safe,
      unsafe,
      nsfwDetected,
      tamperingDetected,
      hasIssues: unsafe > 0 || nsfwDetected > 0 || tamperingDetected > 0
    };
  }, [validationResults]);

  return {
    validating,
    validationResults,
    errors,
    validateImage,
    validateImages,
    clearResults,
    getResult,
    hasUnsafeImages,
    getUnsafeImages,
    getSummary
  };
};

export default useImageValidation;
