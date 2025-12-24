
import React from 'react';
import { RegistrationStep } from '../types';

interface StepTrackerProps {
  currentStep: RegistrationStep;
}

const steps = [
  { id: RegistrationStep.REGISTRATION, label: 'Basic Info' },
  { id: RegistrationStep.SUBJECT_SELECTION, label: 'Subjects' },
  { id: RegistrationStep.PAYMENT, label: 'Payment' },
  { id: RegistrationStep.HALL_TICKET, label: 'Hall Ticket' }
];

const StepTracker: React.FC<StepTrackerProps> = ({ currentStep }) => {
  const currentIdx = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="max-w-4xl mx-auto px-4 mb-10 no-print">
      <div className="flex items-center justify-between relative">
        {/* Connection Line */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10 -translate-y-1/2"></div>
        
        {steps.map((step, idx) => {
          const isActive = idx === currentIdx;
          const isCompleted = idx < currentIdx;
          
          return (
            <div key={step.id} className="flex flex-col items-center bg-transparent">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors
                ${isActive ? 'bg-slate-800 border-slate-800 text-white shadow-lg' : 
                  isCompleted ? 'bg-emerald-600 border-emerald-600 text-white' : 
                  'bg-white border-slate-200 text-slate-400'}
              `}>
                {isCompleted ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="text-sm font-bold">{idx + 1}</span>
                )}
              </div>
              <span className={`text-xs mt-2 font-semibold uppercase tracking-wider ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepTracker;
