import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Check } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface OnboardingProps {
  onComplete: () => void;
}

const STEPS = [
  {
    title: "Add your first expense",
    description: "Use the plus button to record a transaction, add context, and attach a receipt when needed.",
    target: "fab-button",
    icon: "💸"
  },
  {
    title: "Set monthly budgets",
    description: "Head over to the Budgets tab to set limits for each category and track your progress.",
    target: "nav-budgets",
    icon: "📊"
  },
  {
    title: "Spending Insights",
    description: "Check your dashboard for spending patterns and your current financial health score.",
    target: "dashboard-insights",
    icon: "💡"
  },
  {
    title: "Ask your AI Coach",
    description: "Need advice? Chat with your financial coach for savings strategies.",
    target: "nav-coach",
    icon: "🤖"
  }
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
      playSound('add');
    } else {
      onComplete();
      playSound('success');
    }
  };

  const step = STEPS[currentStep];

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="surface-card max-w-md w-full p-8 sm:p-10 rounded-[28px] relative overflow-hidden text-center space-y-8"
      >
        <div className="space-y-4">
           <div className="text-6xl mb-4">{step.icon}</div>
           <h2 className="text-3xl font-semibold text-[var(--text-primary)] leading-tight">{step.title}</h2>
           <p className="text-[var(--text-secondary)] font-medium leading-relaxed">{step.description}</p>
        </div>

        <div className="flex flex-col gap-4">
           <button 
             onClick={handleNext}
             className="w-full py-4 bg-[var(--brand)] text-white font-semibold rounded-2xl flex items-center justify-center gap-3 text-sm transition-colors hover:bg-[var(--brand-strong)]"
           >
              {currentStep === STEPS.length - 1 ? 'Get Started' : 'Next Step'} 
              {currentStep === STEPS.length - 1 ? <Check size={20} /> : <ChevronRight size={20} />}
           </button>
           
           <div className="flex justify-center gap-2">
              {STEPS.map((_, i) => (
                 <div 
                   key={i} 
                   className={`h-1.5 rounded-full transition-all duration-200 ${i === currentStep ? 'w-8 bg-primary-start' : 'w-2 bg-[var(--surface-soft)]'}`} 
                 />
              ))}
           </div>
        </div>

        <p className="text-xs text-[var(--text-muted)]">Step {currentStep + 1} of {STEPS.length}</p>
      </motion.div>
    </div>
  );
};
