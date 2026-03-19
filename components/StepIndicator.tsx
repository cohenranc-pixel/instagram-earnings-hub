import React from 'react';
import { AppState } from '../types';
import { STEPS } from '../constants';

interface StepIndicatorProps {
  currentStep: AppState;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const currentStepIndex = STEPS.findIndex(step => step.id === currentStep);

  return (
    <nav aria-label="Progress" className="py-4">
      <ol role="list" className="flex items-start justify-center max-w-xl mx-auto">
        {STEPS.map((step, stepIdx) => (
          <li key={step.name} className="relative flex-1 flex justify-center">
            {/* Connecting line */}
            {stepIdx < STEPS.length - 1 && (
              <div className="absolute left-1/2 top-4 -translate-x-0 w-full h-0.5 bg-gray-200 dark:bg-gray-700" aria-hidden="true">
                {stepIdx < currentStepIndex && <div className="h-0.5 w-full bg-brand-secondary" />}
              </div>
            )}
            
            <div className="flex flex-col items-center gap-2 z-10">
              {stepIdx < currentStepIndex ? (
                // Completed Step
                <div className="flex h-8 w-8 items-center justify-center bg-brand-secondary rounded-full transition-all duration-300">
                  <svg className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
                  </svg>
                </div>
              ) : stepIdx === currentStepIndex ? (
                // Current Step
                <div className="flex h-8 w-8 items-center justify-center bg-white dark:bg-gray-800 border-2 border-brand-secondary rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(0,191,166,0.7)]" aria-current="step">
                  <span className="h-2.5 w-2.5 bg-brand-secondary rounded-full" aria-hidden="true" />
                </div>
              ) : (
                // Upcoming Step
                <div className="flex h-8 w-8 items-center justify-center bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-full transition-all duration-300">
                </div>
              )}
              <span className="text-sm font-medium text-text-subtitle dark:text-gray-400 whitespace-nowrap">{step.name}</span>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default StepIndicator;