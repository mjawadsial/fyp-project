import React from 'react';

const AIReportConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  usageInfo, 
  loading = false 
}) => {
  if (!isOpen) return null;

  const getTierIcon = (tier) => {
    switch (tier) {
      case 'free': return 'fas fa-user';
      case 'basic': return 'fas fa-star';
      case 'standard': return 'fas fa-star-half-alt';
      case 'premium': return 'fas fa-crown';
      case 'ultimate': return 'fas fa-gem';
      default: return 'fas fa-user';
    }
  };

  const getTierName = (tier) => {
    switch (tier) {
      case 'free': return 'Free';
      case 'basic': return 'Basic ($4.99/month)';
      case 'standard': return 'Standard ($9.99/month)';
      case 'premium': return 'Premium ($29.99/month)';
      case 'ultimate': return 'Ultimate ($49.99/month)';
      default: return 'Unknown';
    }
  };

  const formatResetDate = (resetDate) => {
    if (!resetDate) return null;
    return new Date(resetDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{ backdropFilter: 'blur(4px)' }}>
      <div className="rounded-xl shadow-xl max-w-md w-full border" style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--card-shadow)'
      }}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full flex items-center justify-center" style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
              boxShadow: '0 4px 12px var(--accent-glow)'
            }}>
              <i className={`${getTierIcon(usageInfo?.tier)} text-black text-lg`}></i>
            </div>
            <div>
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>
                Generate AI Report
              </h3>
              <p className="text-sm" style={{ color: 'var(--subtext)' }}>
                {getTierName(usageInfo?.tier)} Plan
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="transition-colors disabled:opacity-50 rounded-lg p-2 hover:bg-surface/50"
            style={{ color: 'var(--subtext)' }}
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <div className="rounded-lg p-4 border" style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)'
            }}>
              <div className="flex items-center mb-2">
                <i className="fas fa-info-circle mr-2" style={{ color: 'var(--accent)' }}></i>
                <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>
                  Usage Information
                </span>
              </div>
              <p className="text-sm font-medium mt-1" style={{ color: 'var(--subtext)' }}>
                {usageInfo?.message || usageInfo?.usageInfo?.message || 'Loading usage information...'}
              </p>
              {(usageInfo?.resetDate || usageInfo?.usageInfo?.subscriptionExpiresAt) && (
                <p className="text-xs mt-2 font-medium" style={{ color: 'var(--subtext)' }}>
                  <i className="fas fa-calendar mr-1"></i>
                  {usageInfo?.resetDate 
                    ? `Expires on ${formatResetDate(usageInfo.resetDate)}`
                    : usageInfo?.usageInfo?.subscriptionExpiresAt
                      ? `Expires on ${formatResetDate(usageInfo.usageInfo.subscriptionExpiresAt)}`
                      : ''}
                </p>
              )}
            </div>
          </div>

          <div className="mb-6 rounded-lg p-4 border" style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)'
          }}>
            <div className="flex items-start">
              <i className="fas fa-clock mr-2 mt-0.5" style={{ color: 'var(--accent)' }}></i>
              <div>
                <span className="font-semibold text-sm block mb-1" style={{ color: 'var(--text)' }}>
                  Generation Time
                </span>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--subtext)' }}>
                  AI report generation can take up to 90 seconds. Please be patient and do not close this window.
                </p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-medium mb-3" style={{ color: 'var(--text)' }}>
              What you'll get:
            </h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start">
                <i className="fas fa-check-circle mr-3 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}></i>
                <span style={{ color: 'var(--subtext)' }}>Detailed vehicle condition analysis</span>
              </li>
              <li className="flex items-start">
                <i className="fas fa-check-circle mr-3 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}></i>
                <span style={{ color: 'var(--subtext)' }}>AI-powered price assessment</span>
              </li>
              <li className="flex items-start">
                <i className="fas fa-check-circle mr-3 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}></i>
                <span style={{ color: 'var(--subtext)' }}>OBD-II data analysis (if provided)</span>
              </li>
              <li className="flex items-start">
                <i className="fas fa-check-circle mr-3 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}></i>
                <span style={{ color: 'var(--subtext)' }}>Trust score calculation</span>
              </li>
            </ul>
          </div>

          {!usageInfo?.canGenerate && (
            <div className="mb-6 rounded-lg p-4 border" style={{
              background: 'var(--surface)',
              borderColor: 'rgba(255, 82, 82, 0.3)'
            }}>
              <div className="flex items-center mb-1">
                <i className="fas fa-exclamation-triangle mr-2" style={{ color: '#ff5252' }}></i>
                <span className="font-medium text-sm" style={{ color: '#ff5252' }}>
                  Limit Reached
                </span>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--subtext)' }}>
                You have reached your AI report generation limit. Upgrade your plan to generate more reports.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg transition-colors disabled:opacity-50 hover:bg-surface/50"
            style={{ color: 'var(--subtext)' }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading || !usageInfo?.canGenerate}
            className="px-6 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-semibold"
            style={{
              background: loading || !usageInfo?.canGenerate 
                ? 'var(--surface)' 
                : 'linear-gradient(90deg, color-mix(in srgb, var(--accent), black 6%), color-mix(in srgb, var(--accent-600), black 6%))',
              color: '#111',
              border: '1px solid color-mix(in srgb, var(--accent), black 10%)',
              boxShadow: loading || !usageInfo?.canGenerate ? 'none' : '0 4px 12px var(--accent-glow)'
            }}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Generating...
              </>
            ) : (
              <>
                <i className="fas fa-robot mr-2"></i>
                Generate Report
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIReportConfirmModal;
