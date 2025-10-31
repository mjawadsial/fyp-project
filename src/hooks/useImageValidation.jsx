import { useState, useCallback } from 'react';
import imageValidationService from '../services/imageValidationService';

/**
 * Custom hook for image validation
 * Provides real-time validation for uploaded images
 */
export const useImageValidation = () => {
  const [validating, setValidating] = useState(false);
  const [validationResults, setValidationResults] = useState({});
  const [errors, setErrors] = useState([]);

  /**
   * Validate a single image
   * @param {File} imageFile - Image file to validate
   * @param {string} context - Validation context ('profile', 'listing', 'general')
   * @returns {Promise<Object>} Validation result
   */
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

  /**
   * Validate multiple images
   * @param {File[]} imageFiles - Array of image files
   * @param {string} context - Validation context
   * @returns {Promise<Object[]>} Array of validation results
   */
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

      // Update state with all results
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

  /**
   * Clear validation results
   */
  const clearResults = useCallback(() => {
    setValidationResults({});
    setErrors([]);
  }, []);

  /**
   * Get validation result for a specific file
   * @param {string} fileName - Name of the file
   * @returns {Object|null} Validation result
   */
  const getResult = useCallback((fileName) => {
    return validationResults[fileName] || null;
  }, [validationResults]);

  /**
   * Check if any images are unsafe
   * @returns {boolean} True if any images are unsafe
   */
  const hasUnsafeImages = useCallback(() => {
    return Object.values(validationResults).some(result => 
      result && !result.safetyCheck.isSafe
    );
  }, [validationResults]);

  /**
   * Get all unsafe images
   * @returns {Array} Array of unsafe image results
   */
  const getUnsafeImages = useCallback(() => {
    return Object.values(validationResults).filter(result => 
      result && !result.safetyCheck.isSafe
    );
  }, [validationResults]);

  /**
   * Get validation summary for all images
   * @returns {Object} Summary statistics
   */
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
