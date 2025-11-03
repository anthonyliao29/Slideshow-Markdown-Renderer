import React from 'react';
import type { SlideToggleType } from '../types';

interface SlideTypeToggleProps {
  currentSlideLayout: string;
  activeSlideIndex: number;
  slideToggleState: Record<number, SlideToggleType>;
  onToggleChange: (slideIndex: number, toggleType: SlideToggleType) => void;
}

const SlideTypeToggle: React.FC<SlideTypeToggleProps> = ({
  currentSlideLayout,
  activeSlideIndex,
  slideToggleState,
  onToggleChange
}) => {
  // Hide toggle for header and title layouts as specified
  const shouldHideToggle = currentSlideLayout === 'header' || currentSlideLayout === 'title';
  
  if (shouldHideToggle) {
    return null;
  }

  const currentToggleState = slideToggleState[activeSlideIndex] || null;

  const handleToggleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newToggleType = event.target.value as SlideToggleType;
    onToggleChange(activeSlideIndex, newToggleType);
  };

  return (
    <fieldset className="slide-type-selector" role="radiogroup" aria-label="Slide Type Selection">
      <div className="radio-option">
        <input
          type="radio"
          id={`none-radio-${activeSlideIndex}`}
          name={`slide-type-${activeSlideIndex}`}
          value=""
          checked={currentToggleState === null}
          onChange={handleToggleChange}
        />
        <label htmlFor={`none-radio-${activeSlideIndex}`} className="none-label">
          None
        </label>
      </div>
      
      <div className="radio-option">
        <input
          type="radio"
          id={`homework-radio-${activeSlideIndex}`}
          name={`slide-type-${activeSlideIndex}`}
          value="homework"
          checked={currentToggleState === 'homework'}
          onChange={handleToggleChange}
        />
        <label htmlFor={`homework-radio-${activeSlideIndex}`} className="homework-label">
          Homework
        </label>
      </div>
      
      <div className="radio-option">
        <input
          type="radio"
          id={`inclass-radio-${activeSlideIndex}`}
          name={`slide-type-${activeSlideIndex}`}
          value="in-class"
          checked={currentToggleState === 'in-class'}
          onChange={handleToggleChange}
        />
        <label htmlFor={`inclass-radio-${activeSlideIndex}`} className="inclass-label">
          In-Class
        </label>
      </div>
    </fieldset>
  );
};

export default SlideTypeToggle;