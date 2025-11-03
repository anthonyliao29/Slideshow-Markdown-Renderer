import React, { useState, useEffect } from 'react';
import { getLayoutGuideContent } from '../utils/layout-guide-content';

interface LayoutGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const LayoutGuide: React.FC<LayoutGuideProps> = ({ isOpen, onClose }) => {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const layoutContent = getLayoutGuideContent();

  const filteredContent = layoutContent.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.rule.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.layoutType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleCard = (layoutType: string) => {
    setExpandedCard(expandedCard === layoutType ? null : layoutType);
  };

  // Close with Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="layout-guide-overlay">
      <div className="layout-guide-container">
        <div className="layout-guide-header">
          <h2 className="layout-guide-title">📖 Layout Guide</h2>
          <button className="layout-guide-close" onClick={onClose}>
            Exit Guide
          </button>
        </div>

        <div className="layout-guide-search">
          <input
            type="text"
            className="layout-guide-search-input"
            placeholder="Search layouts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="layout-guide-content">
          {filteredContent.map((item) => (
            <div key={item.layoutType} className="layout-guide-card">
              <div 
                className={`layout-guide-card-header ${expandedCard === item.layoutType ? 'expanded' : ''}`}
                onClick={() => toggleCard(item.layoutType)}
              >
                <span>{item.title}</span>
                <span className="layout-guide-expand-icon">▼</span>
              </div>
              
              {expandedCard === item.layoutType && (
                <div className="layout-guide-card-content">
                  <div className="layout-guide-rule">
                    <strong>Rule:</strong> {item.rule}
                  </div>
                  
                  <div className="layout-guide-example">
                    <div className="layout-guide-example-header">Example Markdown:</div>
                    <pre className="layout-guide-code">{item.example}</pre>
                  </div>
                  
                  <div className="layout-guide-preview">
                    <div className="layout-guide-preview-header">Result:</div>
                    <div className="layout-guide-preview-content">{item.preview}</div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LayoutGuide;