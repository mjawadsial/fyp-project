import React, { useState, useEffect, useMemo } from 'react';

const AIReport = ({ aiReport, onClose, onUsePrice, isForListingCreation = false }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    // Store original overflow style
    const originalOverflow = document.body.style.overflow;
    
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    
    // Restore on cleanup
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  if (!aiReport) return null;

  // Safety check for completely missing aiReport structure
  if (!aiReport || (typeof aiReport !== 'object')) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="rounded-2xl shadow-xl max-w-md w-full p-6" style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)'
        }}>
          <div className="text-center">
            <i className="fas fa-exclamation-triangle text-4xl mb-4" style={{color: '#f59e0b'}}></i>
            <h3 className="text-xl font-bold mb-2" style={{color: 'var(--text)'}}>Report Not Available</h3>
            <p className="mb-4" style={{color: 'var(--subtext)'}}>
              This AI report appears to be incomplete or corrupted.
            </p>
            <button
              onClick={onClose}
              className="theme-button px-4 py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Safe access to nested properties with fallbacks
  const safeGet = (obj, path, defaultValue = null) => {
    try {
      return path.split('.').reduce((current, key) => {
        return current && current[key] !== undefined ? current[key] : defaultValue;
      }, obj);
    } catch (error) {
      console.warn('Error accessing property:', path, error);
      return defaultValue;
    }
  };

  // Extract data with safe access
  const vehicleInfo = safeGet(aiReport, 'vehicleInfo', {});
  const conditionScore = safeGet(aiReport, 'conditionScore', {});
  const exteriorCondition = safeGet(aiReport, 'exteriorCondition', {});
  const interiorCondition = safeGet(aiReport, 'interiorCondition', {});
  const priceAssessment = safeGet(aiReport, 'priceAssessment', {});
  const obdAnalysis = safeGet(aiReport, 'obdAnalysis', {});
  const odometerAnalysis = safeGet(aiReport, 'odometerAnalysis', {});
  const imageIntegrity = safeGet(aiReport, 'imageIntegrity', {});
  const individualImageAnalysis = safeGet(aiReport, 'individualImageAnalysis', {});
  const normalizeImageKey = (key, fallbackIndex = null) => {
    if (!key && fallbackIndex !== null) {
      return `Image ${fallbackIndex + 1}`;
    }
    if (typeof key !== 'string') {
      return fallbackIndex !== null ? `Image ${fallbackIndex + 1}` : 'Image';
    }
    const cleanedKey = key
      .replace(/[_\-]+/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanedKey) {
      return fallbackIndex !== null ? `Image ${fallbackIndex + 1}` : 'Image';
    }
    return cleanedKey
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const extractDescription = (value) => {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) {
      return value
        .map(item => extractDescription(item))
        .filter(Boolean)
        .join(' ');
    }
    if (typeof value === 'object') {
      const prioritizedKeys = ['description', 'analysis', 'summary', 'details', 'text', 'content', 'value'];
      for (const key of prioritizedKeys) {
        if (typeof value[key] === 'string' && value[key].trim()) {
          return value[key];
        }
      }
      // Fallback: first string value in object
      for (const val of Object.values(value)) {
        const extracted = extractDescription(val);
        if (extracted) return extracted;
      }
    }
    return '';
  };

  const toPlainObject = (value) => {
    if (!value) return null;
    if (value instanceof Map) {
      const obj = {};
      value.forEach((mapVal, key) => {
        obj[key] = mapVal;
      });
      return obj;
    }
    if (typeof value.toJSON === 'function') {
      try {
        return value.toJSON();
      } catch (error) {
        console.warn('Failed to convert value with toJSON()', error);
      }
    }
    if (typeof value.toObject === 'function') {
      try {
        return value.toObject();
      } catch (error) {
        console.warn('Failed to convert value with toObject()', error);
      }
    }
    return value;
  };

  const normalizedIndividualImageAnalysis = useMemo(() => {
    if (!individualImageAnalysis) {
      return [];
    }

    let entries = [];
    const analysisValue = toPlainObject(individualImageAnalysis);

    if (Array.isArray(analysisValue)) {
      entries = analysisValue
        .map((item, index) => {
          if (item == null) return null;
          if (typeof item === 'string') {
            return {
              key: `image_${index}`,
              label: normalizeImageKey(null, index),
              description: item
            };
          }
          if (typeof item === 'object') {
            const key = item.imageType || item.type || item.label || `image_${index}`;
            const description = extractDescription(item);
            if (!description) return null;
            return {
              key,
              label: normalizeImageKey(key, index),
              description
            };
          }
          return null;
        })
        .filter(Boolean);
    } else if (analysisValue && typeof analysisValue === 'object') {
      const processedKeys = new Set();

      const addEntry = (rawKey, value, index) => {
        if (processedKeys.has(rawKey)) return;
        processedKeys.add(rawKey);
        const description = extractDescription(value);
        if (!description) return;
        entries.push({
          key: rawKey || `image_${index}`,
          label: normalizeImageKey(rawKey, index),
          description
        });
      };

      Object.entries(analysisValue).forEach(([key, value], index) => addEntry(key, value, index));

      // Fallback for non-enumerable properties (common with Mongoose docs)
      for (const key in analysisValue) {
        addEntry(key, analysisValue[key], entries.length);
      }
    } else if (typeof analysisValue === 'string') {
      entries = [{
        key: 'image',
        label: 'Image Analysis',
        description: analysisValue
      }];
    }

    return entries;
  }, [individualImageAnalysis]);

  const imageConsistencyCheck = safeGet(aiReport, 'imageConsistencyCheck', {});
  const summary = safeGet(aiReport, 'summary', 'No summary available');
  const generatedAt = safeGet(aiReport, 'generatedAt', new Date());
  // Always show "UCM AI" to users instead of the actual model name
  const aiModel = 'UCM AI';
  const imageCount = safeGet(aiReport, 'imageCount', 0);
  const priceBreakdown = safeGet(aiReport, 'priceBreakdown', null);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getConditionColor = (condition) => {
    switch (condition) {
      case 'Excellent': return { color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' };
      case 'Good': return { color: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)' };
      case 'Fair': return { color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' };
      case 'Poor': return { color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)' };
      default: return { color: 'var(--subtext)', background: 'var(--bg)' };
    }
  };

  const getScoreColor = (score) => {
    if (score >= 8) return '#10b981';
    if (score >= 6) return '#3b82f6';
    if (score >= 4) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 p-0 overflow-hidden" onClick={onClose}>
      <div className="shadow-xl max-w-6xl w-full h-screen sm:h-auto sm:max-h-[90vh] sm:mx-auto sm:my-auto overflow-hidden flex flex-col sm:flex-row sm:rounded-lg" style={{
        background: 'var(--surface)',
        border: '2px solid var(--border)',
        opacity: 1
      }} onClick={(e) => e.stopPropagation()}>
        {/* Mobile Header with Menu Button */}
        <div className="block sm:hidden w-full p-4 relative" style={{
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)'
        }}>
          <div className="flex items-center justify-center">
            <div className="flex flex-col items-center">
              <h2 className="text-lg font-bold" style={{color: 'var(--text)'}}>
                AI Report
              </h2>
              <p className="text-xs" style={{color: 'var(--subtext)'}}>
                {new Date(generatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          {/* Menu Button - Hidden when menu is open */}
          {!isSidebarOpen && (
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-lg"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text)'
              }}
            >
              <i className="fas fa-bars"></i>
            </button>
          )}
          
          {/* Mobile Dropdown Menu */}
          {isSidebarOpen && (
            <div className="mt-4 space-y-1" style={{background: 'var(--surface)'}}>
              {[
                { id: 'overview', label: 'Overview', icon: 'fas fa-chart-line' },
                { id: 'images', label: 'Image Analysis', icon: 'fas fa-images' },
                { id: 'exterior', label: 'Exterior', icon: 'fas fa-car' },
                { id: 'interior', label: 'Interior', icon: 'fas fa-chair' },
                { id: 'odometer', label: 'Odometer', icon: 'fas fa-tachometer-alt' },
                { id: 'integrity', label: 'Image Integrity', icon: 'fas fa-shield-alt' },
                { id: 'obd', label: 'OBD-II', icon: 'fas fa-cogs' },
                { id: 'pricing', label: 'Pricing', icon: 'fas fa-dollar-sign' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-colors rounded-lg ${
                    activeTab === tab.id ? '' : 'hover:opacity-80'
                  }`}
                  style={{
                    background: activeTab === tab.id ? 'var(--accent)' : 'transparent',
                    color: activeTab === tab.id ? '#111' : 'var(--text)',
                    border: activeTab === tab.id ? '1px solid var(--accent)' : '1px solid transparent'
                  }}
                >
                  <i className={`${tab.icon} w-4`}></i>
                  <span className="truncate">{tab.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Vertical Tabs Sidebar */}
        <div className="hidden sm:block w-64 flex-shrink-0 overflow-y-auto" style={{
          background: 'var(--bg)',
          borderRight: '2px solid var(--border)'
        }}>
          <div className="p-4">
            <h2 className="text-xl font-bold mb-2" style={{color: 'var(--text)'}}>
              AI Vehicle Analysis Report
            </h2>
            <p className="text-sm mb-4" style={{color: 'var(--subtext)'}}>
              Generated by {aiModel} • {new Date(generatedAt).toLocaleString()}
            </p>
        </div>

          <div className="space-y-1 px-2 pb-4">
          {[
            { id: 'overview', label: 'Overview', icon: 'fas fa-chart-line' },
            { id: 'images', label: 'Image Analysis', icon: 'fas fa-images' },
            { id: 'exterior', label: 'Exterior', icon: 'fas fa-car' },
            { id: 'interior', label: 'Interior', icon: 'fas fa-chair' },
            { id: 'odometer', label: 'Odometer', icon: 'fas fa-tachometer-alt' },
            { id: 'integrity', label: 'Image Integrity', icon: 'fas fa-shield-alt' },
            { id: 'obd', label: 'OBD-II', icon: 'fas fa-cogs' },
            { id: 'pricing', label: 'Pricing', icon: 'fas fa-dollar-sign' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-colors rounded-lg ${
                  activeTab === tab.id ? '' : 'hover:opacity-80'
                }`}
                style={{
                  background: activeTab === tab.id ? 'var(--accent)' : 'transparent',
                  color: activeTab === tab.id ? '#111' : 'var(--text)',
                  border: activeTab === tab.id ? '1px solid var(--accent)' : '1px solid transparent'
                }}
              >
                <i className={`${tab.icon} w-4`}></i>
                <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-h-0" style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          margin: '1px'
        }}>
          {/* Header with Close Button - Desktop Only */}
          <div className="hidden sm:flex items-center justify-between p-6 flex-shrink-0" style={{
            borderBottom: '1px solid var(--border)'
          }}>
            <div>
              <h3 className="text-2xl font-bold" style={{color: 'var(--text)'}}>
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'images', label: 'Image Analysis' },
                  { id: 'exterior', label: 'Exterior Analysis' },
                  { id: 'interior', label: 'Interior Analysis' },
                  { id: 'odometer', label: 'Odometer Analysis' },
                  { id: 'integrity', label: 'Image Integrity' },
                  { id: 'obd', label: 'OBD-II Analysis' },
                  { id: 'pricing', label: 'Pricing Analysis' }
                ].find(tab => tab.id === activeTab)?.label || 'Analysis'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="hover:opacity-80 transition-opacity p-2 rounded-lg"
              style={{color: 'var(--subtext)'}}
            >
              <i className="fas fa-times text-xl"></i>
            </button>
          </div>

          {/* Mobile Close Button */}
          <div className="block sm:hidden absolute top-4 right-4 z-10">
            <button
              onClick={onClose}
              className="p-2 rounded-full"
              style={{
                background: 'rgba(0, 0, 0, 0.5)',
                color: 'white'
              }}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 min-h-0">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Vehicle Info */}
              <div className="rounded-lg p-4" style={{
                background: 'var(--bg)',
                border: '2px solid var(--border)',
                marginBottom: '16px'
              }}>
                <h3 className="text-lg font-semibold mb-3" style={{color: 'var(--text)'}}>
                  Vehicle Information
                </h3>
                {!vehicleInfo || Object.keys(vehicleInfo).length === 0 ? (
                  <div className="text-center py-4">
                    <i className="fas fa-info-circle text-2xl mb-2" style={{color: 'var(--accent)'}}></i>
                    <p style={{color: 'var(--subtext)'}}>Vehicle information analysis is not available in this report.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <span className="text-sm" style={{color: 'var(--subtext)'}}>Brand</span>
                        <p className="font-medium" style={{color: 'var(--text)'}}>{vehicleInfo.brand || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-sm" style={{color: 'var(--subtext)'}}>Model</span>
                        <p className="font-medium" style={{color: 'var(--text)'}}>{vehicleInfo.model || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-sm" style={{color: 'var(--subtext)'}}>Year</span>
                        <p className="font-medium" style={{color: 'var(--text)'}}>{vehicleInfo.year || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-sm" style={{color: 'var(--subtext)'}}>Color</span>
                        <p className="font-medium" style={{color: 'var(--text)'}}>{vehicleInfo.color || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-sm" style={{color: 'var(--subtext)'}}>Confidence</span>
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 rounded-full h-2" style={{background: 'var(--bg)'}}>
                          <div
                            className="h-2 rounded-full"
                            style={{ 
                              width: `${(vehicleInfo.confidence || 0) * 100}%`,
                              background: 'var(--accent)'
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium" style={{color: 'var(--text)'}}>
                          {Math.round((vehicleInfo.confidence || 0) * 100)}%
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Condition Scores */}
              {!conditionScore || Object.keys(conditionScore).length === 0 ? (
                <div className="rounded-lg p-4" style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)'
                }}>
                  <div className="text-center py-4">
                    <i className="fas fa-chart-line text-2xl mb-2" style={{color: 'var(--accent)'}}></i>
                    <p style={{color: 'var(--subtext)'}}>Condition analysis is not available in this report.</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-lg p-4" style={{
                    background: 'var(--bg)',
                    border: '2px solid var(--border)',
                    marginBottom: '8px'
                  }}>
                    <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>Exterior</h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold" style={{color: getScoreColor(conditionScore.exterior || 0)}}>
                        {conditionScore.exterior || 0}/10
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium" style={{
                        color: getConditionColor(exteriorCondition.overall || 'N/A').color,
                        background: getConditionColor(exteriorCondition.overall || 'N/A').background
                      }}>
                        {exteriorCondition.overall || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-lg p-4" style={{
                    background: 'var(--bg)',
                    border: '2px solid var(--border)',
                    marginBottom: '8px'
                  }}>
                    <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>Interior</h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold" style={{color: getScoreColor(conditionScore.interior || 0)}}>
                        {conditionScore.interior || 0}/10
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium" style={{
                        color: getConditionColor(interiorCondition.overall || 'N/A').color,
                        background: getConditionColor(interiorCondition.overall || 'N/A').background
                      }}>
                        {interiorCondition.overall || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-lg p-4" style={{
                    background: 'var(--bg)',
                    border: '2px solid var(--border)',
                    marginBottom: '8px'
                  }}>
                    <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>Overall</h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold" style={{color: getScoreColor(conditionScore.overall || 0)}}>
                        {conditionScore.overall || 0}/10
                      </span>
                      <span className="text-sm" style={{color: 'var(--subtext)'}}>
                        {imageCount || 0} images analyzed
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="rounded-lg p-4" style={{
                background: 'var(--accent-glow)',
                border: '2px solid var(--accent)',
                marginBottom: '16px'
              }}>
                <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>AI Summary</h4>
                <p style={{color: 'var(--text)'}}>{summary}</p>
              </div>

              {/* OBD-II Analysis */}
              {obdAnalysis && Object.keys(obdAnalysis).length > 0 && (
                <div className="rounded-lg p-4" style={{
                  background: 'var(--bg)',
                  border: '2px solid var(--border)',
                  marginBottom: '16px'
                }}>
                  <h4 className="font-semibold mb-3 flex items-center" style={{color: 'var(--text)'}}>
                    <i className="fas fa-cogs mr-2" style={{color: 'var(--accent)'}}></i>
                    OBD-II Analysis
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium" style={{color: 'var(--text)'}}>Status:</span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium" style={{
                        background: aiReport.obdAnalysis.hasData 
                          ? (aiReport.obdAnalysis.issues.length > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)')
                          : 'var(--bg)',
                        color: aiReport.obdAnalysis.hasData 
                          ? (aiReport.obdAnalysis.issues.length > 0 ? '#ef4444' : '#10b981')
                          : 'var(--subtext)'
                      }}>
                        {aiReport.obdAnalysis.hasData ? 'Data Available' : 'No Data'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium" style={{color: 'var(--text)'}}>Summary:</span>
                      <p style={{color: 'var(--subtext)'}}>{aiReport.obdAnalysis.summary}</p>
                    </div>
                    {aiReport.obdAnalysis.hasData && (
                      <>
                        {aiReport.obdAnalysis.issues.length > 0 && (
                          <div>
                            <span className="font-medium" style={{color: 'var(--text)'}}>Issues Found:</span>
                            <ul className="list-disc list-inside mt-1" style={{color: 'var(--subtext)'}}>
                              {aiReport.obdAnalysis.issues.map((issue, index) => (
                                <li key={index} style={{color: '#ef4444'}}>{issue}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {aiReport.obdAnalysis.recommendations.length > 0 && (
                          <div>
                            <span className="font-medium" style={{color: 'var(--text)'}}>Recommendations:</span>
                            <ul className="list-disc list-inside mt-1" style={{color: 'var(--subtext)'}}>
                              {aiReport.obdAnalysis.recommendations.map((rec, index) => (
                                <li key={index} style={{color: 'var(--accent)'}}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div className="text-sm" style={{color: 'var(--subtext)'}}>
                          <i className="fas fa-database mr-1"></i>
                          {aiReport.obdAnalysis.dataPoints} data points analyzed
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Image Analysis Tab */}
          {activeTab === 'images' && (
            <div className="space-y-6">
              {/* Individual Image Analysis */}
              <div className="rounded-lg p-6" style={{
                background: 'var(--bg)',
                border: '2px solid var(--border)',
                marginBottom: '16px'
              }}>
                <h3 className="text-lg font-semibold mb-4 flex items-center" style={{color: 'var(--text)'}}>
                  <i className="fas fa-images mr-2" style={{color: 'var(--accent)'}}></i>
                  Individual Image Analysis
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {normalizedIndividualImageAnalysis.length > 0 ? (
                    normalizedIndividualImageAnalysis.map(({ key, label, description }) => (
                      <div key={key} className="rounded-lg p-4" style={{
                        background: 'var(--surface)',
                        border: '2px solid var(--border)',
                        marginBottom: '8px'
                      }}>
                        <h4 className="font-medium mb-2 capitalize" style={{color: 'var(--text)'}}>
                          {label}
                        </h4>
                        <p className="text-sm" style={{color: 'var(--subtext)'}}>
                          {description || 'No analysis available for this image'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-8">
                      <i className="fas fa-images text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
                      <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>No Image Analysis Available</h4>
                      <p style={{color: 'var(--subtext)'}}>
                        Individual image analysis is not available in this report.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Image Consistency Check */}
              <div className="rounded-lg p-6" style={{
                background: 'var(--bg)',
                border: '2px solid var(--border)',
                marginBottom: '16px'
              }}>
                <h3 className="text-lg font-semibold mb-4 flex items-center" style={{color: 'var(--text)'}}>
                  <i className="fas fa-search mr-2" style={{color: 'var(--accent)'}}></i>
                  Image Consistency Check
                </h3>
                
                {imageConsistencyCheck && Object.keys(imageConsistencyCheck).length > 0 ? (
                  <div className="space-y-4">
                    {/* Consistency Status */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className={`p-4 rounded-lg border ${
                        imageConsistencyCheck.allImagesSameVehicle 
                          ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700'
                          : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700'
                      }`}>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                          <i className={`fas ${imageConsistencyCheck.allImagesSameVehicle ? 'fa-check-circle text-green-600' : 'fa-exclamation-triangle text-red-600'} mr-2`}></i>
                          Same Vehicle
                        </h4>
                        <p className={`text-sm ${imageConsistencyCheck.allImagesSameVehicle ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
                          {imageConsistencyCheck.allImagesSameVehicle ? 'Yes' : 'No'}
                        </p>
                      </div>
                      
                      <div className={`p-4 rounded-lg border ${
                        imageConsistencyCheck.locationConsistency 
                          ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700'
                          : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-700'
                      }`}>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                          <i className={`fas ${imageConsistencyCheck.locationConsistency ? 'fa-check-circle text-green-600' : 'fa-question-circle text-yellow-600'} mr-2`}></i>
                          Same Location
                        </h4>
                        <p className={`text-sm ${imageConsistencyCheck.locationConsistency ? 'text-green-800 dark:text-green-200' : 'text-yellow-800 dark:text-yellow-200'}`}>
                          {imageConsistencyCheck.locationConsistency ? 'Yes' : 'Unclear'}
                        </p>
                      </div>
                      
                      <div className={`p-4 rounded-lg border ${
                        imageConsistencyCheck.lightingConsistency 
                          ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700'
                          : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-700'
                      }`}>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                          <i className={`fas ${imageConsistencyCheck.lightingConsistency ? 'fa-check-circle text-green-600' : 'fa-question-circle text-yellow-600'} mr-2`}></i>
                          Consistent Lighting
                        </h4>
                        <p className={`text-sm ${imageConsistencyCheck.lightingConsistency ? 'text-green-800 dark:text-green-200' : 'text-yellow-800 dark:text-yellow-200'}`}>
                          {imageConsistencyCheck.lightingConsistency ? 'Yes' : 'Mixed'}
                        </p>
                      </div>
                    </div>

                    {/* Discrepancies */}
                    {imageConsistencyCheck.discrepancies && imageConsistencyCheck.discrepancies.length > 0 && (
                      <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-700">
                        <h4 className="font-medium text-red-900 dark:text-red-200 mb-2 flex items-center">
                          <i className="fas fa-exclamation-triangle text-red-600 mr-2"></i>
                          Discrepancies Found
                        </h4>
                        <ul className="text-sm text-red-800 dark:text-red-300 space-y-1">
                          {imageConsistencyCheck.discrepancies.map((discrepancy, index) => (
                            <li key={index} className="flex items-start">
                              <i className="fas fa-arrow-right text-red-500 mr-2 mt-1 flex-shrink-0"></i>
                              {discrepancy}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Suspicious Content */}
                    {imageConsistencyCheck.suspiciousContent && imageConsistencyCheck.suspiciousContent.length > 0 && (
                      <div className="mb-4 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-700">
                        <h4 className="font-medium text-orange-900 dark:text-orange-200 mb-2 flex items-center">
                          <i className="fas fa-exclamation-circle text-orange-600 mr-2"></i>
                          Suspicious Content
                        </h4>
                        <ul className="text-sm text-orange-800 dark:text-orange-300 space-y-1">
                          {imageConsistencyCheck.suspiciousContent.map((content, index) => (
                            <li key={index} className="flex items-start">
                              <i className="fas fa-arrow-right text-orange-500 mr-2 mt-1 flex-shrink-0"></i>
                              {content}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Image Quality Issues */}
                    {imageConsistencyCheck.imageQualityIssues && imageConsistencyCheck.imageQualityIssues.length > 0 && (
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                        <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-2 flex items-center">
                          <i className="fas fa-info-circle text-blue-600 mr-2"></i>
                          Image Quality Issues
                        </h4>
                        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                          {imageConsistencyCheck.imageQualityIssues.map((issue, index) => (
                            <li key={index} className="flex items-start">
                              <i className="fas fa-arrow-right text-blue-500 mr-2 mt-1 flex-shrink-0"></i>
                              {issue}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <i className="fas fa-search text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
                    <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>No Consistency Analysis Available</h4>
                    <p style={{color: 'var(--subtext)'}}>
                      Image consistency analysis is not available in this report.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Exterior Tab */}
          {activeTab === 'exterior' && (
            <div className="space-y-4">
              <div className="rounded-lg p-4" style={{
                background: 'var(--bg)',
                border: '2px solid var(--border)',
                marginBottom: '16px'
              }}>
                <h3 className="text-lg font-semibold mb-3" style={{color: 'var(--text)'}}>
                  Exterior Condition: {exteriorCondition.overall || 'N/A'}
                </h3>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium" style={{color: 'var(--text)'}}>Paint:</span>
                    <p style={{color: 'var(--subtext)'}}>{exteriorCondition.paint || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="font-medium" style={{color: 'var(--text)'}}>Body:</span>
                    <p style={{color: 'var(--subtext)'}}>{exteriorCondition.body || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="font-medium" style={{color: 'var(--text)'}}>Tires:</span>
                    <p style={{color: 'var(--subtext)'}}>{exteriorCondition.tires || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="font-medium" style={{color: 'var(--text)'}}>Glass:</span>
                    <p style={{color: 'var(--subtext)'}}>{exteriorCondition.glass || 'N/A'}</p>
                  </div>
                  {exteriorCondition.damage && exteriorCondition.damage.length > 0 && (
                    <div>
                      <span className="font-medium" style={{color: 'var(--text)'}}>Damage Found:</span>
                      <ul className="list-disc list-inside mt-1" style={{color: 'var(--subtext)'}}>
                        {exteriorCondition.damage.map((damage, index) => (
                          <li key={index}>{damage}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Interior Tab */}
          {activeTab === 'interior' && (
            <div className="space-y-4">
              <div className="rounded-lg p-4" style={{
                background: 'var(--bg)',
                border: '2px solid var(--border)',
                marginBottom: '16px'
              }}>
                <h3 className="text-lg font-semibold mb-3" style={{color: 'var(--text)'}}>
                  Interior Condition: {interiorCondition.overall || 'N/A'}
                </h3>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium" style={{color: 'var(--text)'}}>Seats:</span>
                    <p style={{color: 'var(--subtext)'}}>{interiorCondition.seats || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="font-medium" style={{color: 'var(--text)'}}>Dashboard:</span>
                    <p style={{color: 'var(--subtext)'}}>{interiorCondition.dashboard || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="font-medium" style={{color: 'var(--text)'}}>Steering:</span>
                    <p style={{color: 'var(--subtext)'}}>{interiorCondition.steering || 'N/A'}</p>
                  </div>
                  {interiorCondition.damage && interiorCondition.damage.length > 0 && (
                    <div>
                      <span className="font-medium" style={{color: 'var(--text)'}}>Damage Found:</span>
                      <ul className="list-disc list-inside mt-1" style={{color: 'var(--subtext)'}}>
                        {interiorCondition.damage.map((damage, index) => (
                          <li key={index}>{damage}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Odometer Analysis Tab */}
          {activeTab === 'odometer' && (
            <div className="space-y-4">
              {odometerAnalysis && Object.keys(odometerAnalysis).length > 0 ? (
                <div className="rounded-lg p-6" style={{
                  background: 'var(--bg)',
                  border: '2px solid var(--border)',
                  marginBottom: '16px'
                }}>
                  <h3 className="text-lg font-semibold mb-4 flex items-center" style={{color: 'var(--text)'}}>
                    <i className="fas fa-tachometer-alt mr-2" style={{color: 'var(--accent)'}}></i>
                    Odometer Reading Analysis
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="rounded-lg p-4" style={{
                      background: 'var(--surface)',
                      border: '2px solid var(--border)',
                      marginBottom: '8px'
                    }}>
                      <h4 className="font-medium mb-2" style={{color: 'var(--text)'}}>Image Reading</h4>
                      <p className="text-2xl font-bold" style={{color: 'var(--accent)'}}>
                        {odometerAnalysis.imageReading ? `${odometerAnalysis.imageReading.toLocaleString()} km` : 'Not detected'}
                      </p>
                      <p className="text-sm mt-1" style={{color: 'var(--subtext)'}}>
                        Confidence: {odometerAnalysis.confidence ? `${Math.round(odometerAnalysis.confidence * 100)}%` : 'N/A'}
                      </p>
                    </div>
                    
                    <div className="rounded-lg p-4" style={{
                      background: 'var(--surface)',
                      border: '2px solid var(--border)',
                      marginBottom: '8px'
                    }}>
                      <h4 className="font-medium mb-2" style={{color: 'var(--text)'}}>Provided Reading</h4>
                      <p className="text-2xl font-bold" style={{color: '#10b981'}}>
                        {odometerAnalysis.providedReading ? `${odometerAnalysis.providedReading.toLocaleString()} km` : 'N/A'}
                      </p>
                      <p className="text-sm mt-1" style={{color: 'var(--subtext)'}}>
                        Seller reported mileage
                      </p>
                    </div>
                  </div>

                  {odometerAnalysis.match !== null && (
                    <div className="p-4 rounded-lg" style={{
                      background: odometerAnalysis.match ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      border: `1px solid ${odometerAnalysis.match ? '#10b981' : '#ef4444'}`
                    }}>
                      <div className="flex items-center">
                        <i className={`fas ${odometerAnalysis.match ? 'fa-check-circle' : 'fa-exclamation-triangle'} mr-2`} style={{
                          color: odometerAnalysis.match ? '#10b981' : '#ef4444'
                        }}></i>
                        <span className="font-medium" style={{
                          color: odometerAnalysis.match ? '#10b981' : '#ef4444'
                        }}>
                          {odometerAnalysis.match ? 'Readings Match' : 'Readings Do Not Match'}
                        </span>
                      </div>
                      {odometerAnalysis.discrepancy && (
                        <p className="text-sm mt-2" style={{color: 'var(--subtext)'}}>
                          Difference: {Math.abs(odometerAnalysis.discrepancy).toLocaleString()} km
                        </p>
                      )}
                    </div>
                  )}

                  {odometerAnalysis.notes && (
                    <div className="mt-4 p-4 rounded-lg" style={{
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--accent)'
                    }}>
                      <h4 className="font-medium mb-2" style={{color: 'var(--text)'}}>Analysis Notes</h4>
                      <p className="text-sm" style={{color: 'var(--text)'}}>{odometerAnalysis.notes}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg p-6 text-center" style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)'
                }}>
                  <i className="fas fa-tachometer-alt text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
                  <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>Odometer Analysis Not Available</h4>
                  <p style={{color: 'var(--subtext)'}}>
                    No dashboard images were provided for odometer reading analysis.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Image Integrity Tab */}
          {activeTab === 'integrity' && (
            <div className="space-y-4">
              {imageIntegrity && Object.keys(imageIntegrity).length > 0 ? (
                <div className="rounded-lg p-6" style={{
                  background: 'var(--bg)',
                  border: '2px solid var(--border)',
                  marginBottom: '16px'
                }}>
                  <h3 className="text-lg font-semibold mb-4 flex items-center" style={{color: 'var(--text)'}}>
                    <i className="fas fa-shield-alt mr-2" style={{color: 'var(--accent)'}}></i>
                    Image Integrity Analysis
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="p-4 rounded-lg" style={{
                      background: imageIntegrity.tamperingDetected 
                        ? 'rgba(239, 68, 68, 0.1)' 
                        : 'rgba(16, 185, 129, 0.1)',
                      border: `2px solid ${imageIntegrity.tamperingDetected ? '#ef4444' : '#10b981'}`,
                      marginBottom: '8px'
                    }}>
                      <h4 className="font-medium mb-2 flex items-center" style={{color: 'var(--text)'}}>
                        <i className={`fas ${imageIntegrity.tamperingDetected ? 'fa-exclamation-triangle' : 'fa-check-circle'} mr-2`} style={{
                          color: imageIntegrity.tamperingDetected ? '#ef4444' : '#10b981'
                        }}></i>
                        Tampering Detection
                      </h4>
                      <p className="text-lg font-bold" style={{
                        color: imageIntegrity.tamperingDetected ? '#ef4444' : '#10b981'
                      }}>
                        {imageIntegrity.tamperingDetected ? 'Detected' : 'Clean'}
                      </p>
                      <p className="text-sm mt-1" style={{color: 'var(--subtext)'}}>
                        Confidence: {Math.round((imageIntegrity.tamperingConfidence || 0) * 100)}%
                      </p>
                    </div>
                    
                    <div className="p-4 rounded-lg" style={{
                      background: imageIntegrity.imageQuality === 'Excellent' || imageIntegrity.imageQuality === 'Good'
                        ? 'rgba(16, 185, 129, 0.1)' 
                        : 'rgba(245, 158, 11, 0.1)',
                      border: `2px solid ${imageIntegrity.imageQuality === 'Excellent' || imageIntegrity.imageQuality === 'Good' ? '#10b981' : '#f59e0b'}`,
                      marginBottom: '8px'
                    }}>
                      <h4 className="font-medium mb-2 flex items-center" style={{color: 'var(--text)'}}>
                        <i className="fas fa-image mr-2" style={{color: 'var(--accent)'}}></i>
                        Image Quality
                      </h4>
                      <p className="text-lg font-bold" style={{
                        color: imageIntegrity.imageQuality === 'Excellent' || imageIntegrity.imageQuality === 'Good' ? '#10b981' : '#f59e0b'
                      }}>
                        {imageIntegrity.imageQuality || 'Unknown'}
                      </p>
                      <p className="text-sm mt-1" style={{color: 'var(--subtext)'}}>
                        Overall assessment
                      </p>
                    </div>
                  </div>

                  {imageIntegrity.tamperingDetails && imageIntegrity.tamperingDetails.length > 0 && (
                    <div className="mb-4 p-4 rounded-lg" style={{
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid #ef4444'
                    }}>
                      <h4 className="font-medium mb-2" style={{color: '#ef4444'}}>Tampering Indicators</h4>
                      <ul className="text-sm space-y-1" style={{color: '#ef4444'}}>
                        {imageIntegrity.tamperingDetails.map((detail, index) => (
                          <li key={index} className="flex items-start">
                            <i className="fas fa-arrow-right mr-2 mt-1 flex-shrink-0" style={{color: '#ef4444'}}></i>
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {imageIntegrity.suspiciousElements && imageIntegrity.suspiciousElements.length > 0 && (
                    <div className="mb-4 p-4 rounded-lg" style={{
                      background: 'rgba(245, 158, 11, 0.1)',
                      border: '1px solid #f59e0b'
                    }}>
                      <h4 className="font-medium mb-2" style={{color: '#f59e0b'}}>Suspicious Elements</h4>
                      <ul className="text-sm space-y-1" style={{color: '#f59e0b'}}>
                        {imageIntegrity.suspiciousElements.map((element, index) => (
                          <li key={index} className="flex items-start">
                            <i className="fas fa-arrow-right mr-2 mt-1 flex-shrink-0" style={{color: '#f59e0b'}}></i>
                            {element}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {imageIntegrity.recommendations && imageIntegrity.recommendations.length > 0 && (
                    <div className="p-4 rounded-lg" style={{
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--accent)'
                    }}>
                      <h4 className="font-medium mb-2" style={{color: 'var(--text)'}}>Recommendations</h4>
                      <ul className="text-sm space-y-1" style={{color: 'var(--text)'}}>
                        {imageIntegrity.recommendations.map((recommendation, index) => (
                          <li key={index} className="flex items-start">
                            <i className="fas fa-lightbulb mr-2 mt-1 flex-shrink-0" style={{color: 'var(--accent)'}}></i>
                            {recommendation}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg p-6 text-center" style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)'
                }}>
                  <i className="fas fa-shield-alt text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
                  <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>Image Integrity Analysis Not Available</h4>
                  <p style={{color: 'var(--subtext)'}}>
                    No images were provided for integrity analysis.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* OBD-II Tab */}
          {activeTab === 'obd' && (
            <div className="space-y-4">
              {obdAnalysis && Object.keys(obdAnalysis).length > 0 ? (
                <div className="rounded-lg p-6" style={{
                  background: 'var(--bg)',
                  border: '2px solid var(--border)',
                  marginBottom: '16px'
                }}>
                  <h3 className="text-lg font-semibold mb-4 flex items-center" style={{color: 'var(--text)'}}>
                    <i className="fas fa-cogs mr-2" style={{color: 'var(--accent)'}}></i>
                    OBD-II Diagnostic Analysis
                  </h3>
                  
                  <div className="space-y-6">
                    {/* Status Overview */}
                    <div className="rounded-lg p-4" style={{
                      background: 'var(--surface)',
                      border: '2px solid var(--border)',
                      marginBottom: '16px'
                    }}>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold" style={{color: 'var(--text)'}}>Analysis Status</h4>
                        <span className="px-3 py-1 rounded-full text-sm font-medium" style={{
                          background: obdAnalysis.hasData 
                            ? (obdAnalysis.issues?.length > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)')
                            : 'var(--bg)',
                          color: obdAnalysis.hasData 
                            ? (obdAnalysis.issues?.length > 0 ? '#ef4444' : '#10b981')
                            : 'var(--subtext)'
                        }}>
                          {obdAnalysis.hasData ? 'Data Available' : 'No Data'}
                        </span>
                      </div>
                      <p style={{color: 'var(--subtext)'}}>{obdAnalysis.summary || 'No summary available'}</p>
                    </div>

                    {/* Issues Found */}
                    {obdAnalysis.hasData && obdAnalysis.issues?.length > 0 && (
                      <div className="rounded-lg p-4" style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid #ef4444'
                      }}>
                        <h4 className="font-semibold mb-3 flex items-center" style={{color: '#ef4444'}}>
                          <i className="fas fa-exclamation-triangle mr-2"></i>
                          Issues Detected ({obdAnalysis.issues.length})
                        </h4>
                        <ul className="space-y-2">
                          {obdAnalysis.issues.map((issue, index) => (
                            <li key={index} className="flex items-start" style={{color: '#ef4444'}}>
                              <i className="fas fa-times-circle mr-2 mt-0.5" style={{color: '#ef4444'}}></i>
                              {issue}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Recommendations */}
                    {obdAnalysis.hasData && obdAnalysis.recommendations?.length > 0 && (
                      <div className="rounded-lg p-4" style={{
                        background: 'var(--accent-glow)',
                        border: '1px solid var(--accent)'
                      }}>
                        <h4 className="font-semibold mb-3 flex items-center" style={{color: 'var(--text)'}}>
                          <i className="fas fa-lightbulb mr-2"></i>
                          Recommendations ({obdAnalysis.recommendations.length})
                        </h4>
                        <ul className="space-y-2">
                          {obdAnalysis.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start" style={{color: 'var(--text)'}}>
                              <i className="fas fa-arrow-right mr-2 mt-0.5" style={{color: 'var(--accent)'}}></i>
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Data Statistics */}
                    {obdAnalysis.hasData && (
                      <div className="rounded-lg p-4" style={{
                        background: 'var(--bg)',
                        border: '1px solid var(--border)'
                      }}>
                        <h4 className="font-semibold mb-3 flex items-center" style={{color: 'var(--text)'}}>
                          <i className="fas fa-database mr-2" style={{color: 'var(--accent)'}}></i>
                          Data Analysis
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-sm" style={{color: 'var(--subtext)'}}>Data Points Analyzed:</span>
                            <p className="text-lg font-semibold" style={{color: 'var(--text)'}}>
                              {obdAnalysis.dataPoints || 0}
                            </p>
                          </div>
                          <div>
                            <span className="text-sm" style={{color: 'var(--subtext)'}}>Issues Found:</span>
                            <p className="text-lg font-semibold" style={{color: 'var(--text)'}}>
                              {obdAnalysis.issues?.length || 0}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* No Data Message */}
                    {!obdAnalysis.hasData && (
                      <div className="rounded-lg p-6 text-center" style={{
                        background: 'var(--bg)',
                        border: '1px solid var(--border)'
                      }}>
                        <i className="fas fa-info-circle text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
                        <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>No OBD-II Data Available</h4>
                        <p style={{color: 'var(--subtext)'}}>
                          Upload a CSV file containing OBD-II sensor data to get detailed diagnostic analysis.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg p-6 text-center" style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)'
                }}>
                  <i className="fas fa-cogs text-4xl mb-4" style={{color: 'var(--subtext)'}}></i>
                  <h4 className="font-semibold mb-2" style={{color: 'var(--text)'}}>OBD-II Analysis Not Available</h4>
                  <p style={{color: 'var(--subtext)'}}>
                    OBD-II analysis data is not included in this report.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Pricing Tab */}
          {activeTab === 'pricing' && (
            !priceAssessment || Object.keys(priceAssessment).length === 0 ? (
              <div className="bg-gray-100 dark:bg-gray-600 rounded-lg p-6 text-center">
                <i className="fas fa-dollar-sign text-4xl text-gray-400 mb-4"></i>
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Pricing Analysis Not Available</h4>
                <p className="text-gray-600 dark:text-gray-400">
                  Pricing analysis data is not available in this report.
                </p>
              </div>
            ) : (
            <div className="space-y-6">
              <div className="rounded-lg p-4" style={{
                background: 'var(--bg)',
                border: '2px solid var(--border)',
                marginBottom: '16px'
              }}>
                <h3 className="text-lg font-semibold mb-3" style={{color: 'var(--text)'}}>
                  Price Assessment
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm" style={{color: 'var(--subtext)'}}>Market Price</span>
                      <p className="text-xl font-bold" style={{color: 'var(--text)'}}>
                        {priceAssessment.marketPrice ? formatPrice(priceAssessment.marketPrice) : 'N/A'}
                      </p>
                      <p className="text-xs" style={{color: 'var(--subtext)'}}>
                        Based on Pakistani market research (Pakwheels, OLX)
                      </p>
                    </div>
                    <div>
                      <span className="text-sm" style={{color: 'var(--subtext)'}}>Condition Adjustment</span>
                      <p className="text-xl font-bold" style={{
                        color: (priceAssessment.conditionAdjustment || 0) >= 0 ? '#10b981' : '#ef4444'
                      }}>
                        {(priceAssessment.conditionAdjustment || 0) >= 0 ? '+' : ''}
                        {priceAssessment.conditionAdjustment || 0}%
                      </p>
                      <p className="text-xs" style={{color: 'var(--subtext)'}}>
                        Based on vehicle condition assessment
                      </p>
                    </div>
                  </div>
                  
                  {/* Detailed Pricing Breakdown */}
                  <div className="pt-4" style={{
                    borderTop: '1px solid var(--border)'
                  }}>
                    <h4 className="font-medium mb-3" style={{color: 'var(--text)'}}>Pricing Breakdown</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span style={{color: 'var(--subtext)'}}>Base Market Price:</span>
                        <span className="font-medium" style={{color: 'var(--text)'}}>
                          {priceAssessment.marketPrice ? formatPrice(priceAssessment.marketPrice) : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{color: 'var(--subtext)'}}>Condition Adjustment:</span>
                        <span className="font-medium" style={{
                          color: (priceAssessment.conditionAdjustment || 0) >= 0 ? '#10b981' : '#ef4444'
                        }}>
                          {(priceAssessment.conditionAdjustment || 0) >= 0 ? '+' : ''}
                          {priceAssessment.conditionAdjustment || 0}%
                        </span>
                      </div>
                      {priceBreakdown && (
                        <>
                          <div className="flex justify-between">
                            <span style={{color: 'var(--subtext)'}}>Mileage Deduction:</span>
                            <span className="font-medium" style={{color: '#ef4444'}}>
                              -{formatPrice(priceBreakdown.mileagePenalty || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span style={{color: 'var(--subtext)'}}>Damage Deduction:</span>
                            <span className="font-medium" style={{color: '#ef4444'}}>
                              -{formatPrice(priceBreakdown.damagePenalty || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span style={{color: 'var(--subtext)'}}>OBD-II Faults Deduction:</span>
                            <span className="font-medium" style={{color: '#ef4444'}}>
                              -{formatPrice(priceBreakdown.obdPenalty || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span style={{color: 'var(--subtext)'}}>Missing Images Penalty:</span>
                            <span className="font-medium" style={{color: '#ef4444'}}>
                              -{formatPrice(priceBreakdown.missingImagesPenalty || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span style={{color: 'var(--subtext)'}}>Missing OBD-II Data Penalty:</span>
                            <span className="font-medium" style={{color: '#ef4444'}}>
                              -{formatPrice(priceBreakdown.missingOBDPenalty || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between pt-2" style={{borderTop: '1px solid var(--border)'}}>
                            <span className="font-medium" style={{color: 'var(--text)'}}>Total Deductions:</span>
                            <span className="font-bold" style={{color: '#ef4444'}}>
                              -{formatPrice(priceBreakdown.totalPenalties || 0)}
                            </span>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between">
                        <span style={{color: 'var(--subtext)'}}>Adjusted Price:</span>
                        <span className="font-medium" style={{color: 'var(--text)'}}>
                          {priceAssessment.marketPrice && priceAssessment.conditionAdjustment ? 
                            formatPrice(Math.floor(priceAssessment.marketPrice * (1 + priceAssessment.conditionAdjustment/100))) : 
                            'N/A'
                          }
                        </span>
                      </div>
                      <div className="pt-2" style={{
                        borderTop: '1px solid var(--border)'
                      }}>
                        <div className="flex justify-between">
                          <span style={{color: 'var(--subtext)'}}>Price Range (Min-Max):</span>
                          <span className="font-medium" style={{color: 'var(--text)'}}>
                            {priceAssessment.suggestedRange ? 
                              `${formatPrice(priceAssessment.suggestedRange.min)} - ${formatPrice(priceAssessment.suggestedRange.max)}` : 
                              'N/A'
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg p-4" style={{
                background: 'var(--accent-glow)',
                border: '2px solid var(--accent)',
                marginBottom: '16px'
              }}>
                <h4 className="font-semibold mb-3" style={{color: 'var(--text)'}}>
                  AI Suggested Price Range
                </h4>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-center">
                    <span className="text-sm" style={{color: 'var(--subtext)'}}>Minimum</span>
                    <p className="text-lg font-bold" style={{color: 'var(--text)'}}>
                      {priceAssessment.suggestedRange ? formatPrice(priceAssessment.suggestedRange.min) : 'N/A'}
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-sm" style={{color: 'var(--subtext)'}}>Maximum</span>
                    <p className="text-lg font-bold" style={{color: 'var(--text)'}}>
                      {priceAssessment.suggestedRange ? formatPrice(priceAssessment.suggestedRange.max) : 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="text-center">
                  <span className="text-sm" style={{color: 'var(--subtext)'}}>Confidence</span>
                  <div className="flex items-center justify-center space-x-2 mt-1">
                    <div className="w-32 rounded-full h-2" style={{background: 'var(--bg)'}}>
                      <div
                        className="h-2 rounded-full"
                        style={{ 
                          width: `${(priceAssessment.confidence || 0) * 100}%`,
                          background: 'var(--accent)'
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium" style={{color: 'var(--text)'}}>
                      {Math.round((priceAssessment.confidence || 0) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {priceBreakdown && (
                <div className="rounded-lg p-4" style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)'
                }}>
                  <h4 className="font-semibold mb-3 flex items-center" style={{color: 'var(--text)'}}>
                    <i className="fas fa-exclamation-triangle mr-2" style={{color: '#f59e0b'}}></i>
                    Missing Data Impact
                  </h4>
                  <div className="text-sm space-y-1" style={{color: 'var(--text)'}}>
                    <div>
                      Images provided: {priceBreakdown.missingDataInfo?.providedSlots || 0} / {priceBreakdown.missingDataInfo?.expectedSlots || 0}
                    </div>
                    {priceBreakdown.missingDataInfo?.missingSlotNames?.length > 0 && (
                      <div>
                        Missing: {priceBreakdown.missingDataInfo.missingSlotNames.join(', ')}
                      </div>
                    )}
                    <div>OBD-II data: {priceBreakdown.missingDataInfo?.obdProvided ? 'Provided' : 'Missing (10% penalty)'}</div>
                  </div>
                </div>
              )}

              {/* Only show price action buttons when creating a listing, not when viewing */}
              {isForListingCreation && (
                <div className="flex space-x-3">
                  <button
                    onClick={() => onUsePrice(priceAssessment.suggestedRange?.min)}
                    disabled={!priceAssessment.suggestedRange?.min}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Use Minimum Price
                  </button>
                  <button
                    onClick={() => onUsePrice(priceAssessment.suggestedRange?.max)}
                    disabled={!priceAssessment.suggestedRange?.max}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Use Maximum Price
                  </button>
                  <button
                    onClick={() => onUsePrice(priceAssessment.marketPrice)}
                    disabled={!priceAssessment.marketPrice}
                    className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Use Market Price
                  </button>
                </div>
              )}
            </div>
            )
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIReport;
