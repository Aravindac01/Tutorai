'use client';

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Lightbulb, 
  Target, 
  ChevronRight,
  AlertCircle,
  Loader2,
  Trophy,
  Brain,
  Eye,
  Volume2
} from 'lucide-react';
import { TutorChallenge, ValidationStatus, ValidationResult } from '@/types';
import { cn, calculateProgress, formatTime } from '@/lib/utils';

interface StepManagerProps {
  challenge: TutorChallenge;
  currentStep: number;
  validationStatus: ValidationStatus;
  lastValidation: ValidationResult | null;
  completedSteps: Set<string>;
}

export default function StepManager({ 
  challenge, 
  currentStep, 
  validationStatus,
  lastValidation,
  completedSteps 
}: StepManagerProps) {
  const getAIAnswer = async () => {
    if (!activeStepData || loadingAnswer) return;
    
    setLoadingAnswer(true);
    try {
      const response = await fetch('/api/get-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stepTitle: activeStepData.title,
          stepDescription: activeStepData.description,
          instruction: activeStepData.instruction,
          topic: challenge.title
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setAiAnswer(data.answer);
        setShowAIAnswer(true);
      }
    } catch (error) {
      console.error('Failed to get AI answer:', error);
    } finally {
      setLoadingAnswer(false);
    }
  };

  const explainContent = () => {
    if (!activeStepData) return;
    setIsExplaining(true);
    // This could integrate with speech synthesis
    const explanation = `Let me explain step ${currentStep + 1}: ${activeStepData.title}. ${activeStepData.instruction} ${activeStepData.hint}`;
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(explanation);
      utterance.onend = () => setIsExplaining(false);
      speechSynthesis.speak(utterance);
    } else {
      alert(explanation);
      setIsExplaining(false);
    }
  };

  const [showAIAnswer, setShowAIAnswer] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);

  const progress = calculateProgress(completedSteps, challenge.steps.length);
  const isCompleted = currentStep >= challenge.steps.length;
  const activeStepData = !isCompleted ? challenge.steps[currentStep] : null;

  const getStepStatus = (stepIndex: number) => {
    const step = challenge.steps[stepIndex];
    if (completedSteps.has(step.id)) return 'completed';
    if (stepIndex === currentStep) return 'current';
    if (stepIndex < currentStep) return 'skipped';
    return 'upcoming';
  };

  const getValidationStatusColor = () => {
    switch (validationStatus) {
      case 'success': return 'text-success-600';
      case 'needs-revision': return 'text-warning-600';
      case 'error': return 'text-error-600';
      case 'pending': return 'text-primary-600';
      default: return 'text-secondary-600';
    }
  };

  const getValidationIcon = () => {
    switch (validationStatus) {
      case 'success': 
        return <CheckCircle2 className="w-5 h-5 text-success-600" />;
      case 'needs-revision': 
        return <AlertCircle className="w-5 h-5 text-warning-600" />;
      case 'error': 
        return <AlertCircle className="w-5 h-5 text-error-600" />;
      case 'pending': 
        return <Loader2 className="w-5 h-5 text-primary-600 animate-spin" />;
      default: 
        return <Target className="w-5 h-5 text-secondary-400" />;
    }
  };

  if (isCompleted) {
    return (
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-success-500 to-success-600 text-white">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Congratulations!</h2>
              <p className="text-success-100 text-sm">Challenge completed</p>
            </div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-success-100">Progress</span>
              <span className="font-medium">100%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 mt-2">
              <div className="bg-white rounded-full h-2 w-full transition-all duration-300" />
            </div>
          </div>
        </div>

        {/* Completion Summary */}
        <div className="flex-1 p-6">
          <div className="card p-6">
            <h3 className="text-lg font-medium text-secondary-900 mb-4">
              What You've Learned
            </h3>
            
            <div className="space-y-4">
              {challenge.steps.map((step, index) => (
                <div key={step.id} className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-success-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-secondary-900">
                      {step.title}
                    </p>
                    <p className="text-xs text-secondary-600 mt-1">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-accent-50 border border-accent-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <Lightbulb className="w-5 h-5 text-accent-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-accent-900">
                    Keep Learning!
                  </p>
                  <p className="text-xs text-accent-700 mt-1">
                    Try exploring related topics or increase the difficulty level for your next challenge.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with Progress */}
      <div className="p-6 bg-gradient-to-r from-accent-500 to-primary-600 text-white">
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-1">{challenge.title}</h2>
          <p className="text-accent-100 text-sm">{challenge.description}</p>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-accent-100">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center space-x-4 text-sm text-accent-100">
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>~{formatTime(challenge.estimatedTime)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Target className="w-4 h-4" />
            <span>{currentStep + 1} of {challenge.steps.length}</span>
          </div>
        </div>
      </div>

      {/* Steps List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <h3 className="text-sm font-medium text-secondary-700 mb-3">Steps</h3>
          
          <div className="space-y-2">
            {challenge.steps.map((step, index) => {
              const status = getStepStatus(index);
              const isCurrent = index === currentStep;
              
              return (
                <div
                  key={step.id}
                  className={cn(
                    "flex items-start space-x-3 p-3 rounded-lg border transition-colors",
                    isCurrent 
                      ? "bg-accent-50 border-accent-200" 
                      : status === 'completed'
                      ? "bg-success-50 border-success-200"
                      : "bg-white border-secondary-200"
                  )}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-success-500" />
                    ) : isCurrent ? (
                      <div className="w-5 h-5 rounded-full border-2 border-accent-500 bg-accent-100" />
                    ) : (
                      <Circle className="w-5 h-5 text-secondary-400" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "text-sm font-medium",
                      isCurrent ? "text-accent-900" : "text-secondary-900"
                    )}>
                      {step.title}
                    </p>
                    <p className={cn(
                      "text-xs mt-1",
                      isCurrent ? "text-accent-700" : "text-secondary-600"
                    )}>
                      {step.description}
                    </p>
                  </div>
                  
                  {isCurrent && (
                    <ChevronRight className="w-4 h-4 text-accent-500 flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Current Step Details */}
      {activeStepData && (
        <div className="border-t border-secondary-200 p-4 bg-white">
          <div className="mb-4">
            <h4 className="text-sm font-medium text-secondary-900 mb-2">
              Current Step Instructions
            </h4>
            <p className="text-sm text-secondary-700 leading-relaxed">
              {activeStepData.instruction}
            </p>
          </div>

          {/* Hint Section */}
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <Lightbulb className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-medium text-amber-900 mb-1">Hint</p>
                <p className="text-xs text-amber-800 mb-3">
                  {activeStepData.hint}
                </p>
                
                <div className="flex space-x-2">
                  <button
                    onClick={getAIAnswer}
                    disabled={loadingAnswer}
                    className={cn(
                      "btn btn-outline px-3 py-1 text-xs",
                      loadingAnswer && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {loadingAnswer ? (
                      <div className="flex items-center">
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Getting...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <Brain className="w-3 h-3 mr-1" />
                        Get AI Answer
                      </div>
                    )}
                  </button>
                  
                  <button
                    onClick={explainContent}
                    disabled={isExplaining}
                    className="btn btn-outline px-3 py-1 text-xs"
                  >
                    <div className="flex items-center">
                      <Volume2 className={cn(
                        "w-3 h-3 mr-1",
                        isExplaining && "animate-pulse"
                      )} />
                      {isExplaining ? 'Explaining...' : 'Explain'}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* AI Answer Section */}
          {showAIAnswer && aiAnswer && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start space-x-2">
                <Brain className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-medium text-blue-900">AI Complete Answer</p>
                    <button
                      onClick={() => setShowAIAnswer(false)}
                      className="text-blue-500 hover:text-blue-700 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="text-xs text-blue-800">
                    {aiAnswer}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Validation Status */}
          {validationStatus !== 'idle' && (
            <div className="p-3 border rounded-lg">
              <div className="flex items-start space-x-2 mb-2">
                {getValidationIcon()}
                <div className="flex-1">
                  <p className={cn("text-xs font-medium", getValidationStatusColor())}>
                    {validationStatus === 'pending' && 'Analyzing your work...'}
                    {validationStatus === 'success' && 'Great work!'}
                    {validationStatus === 'needs-revision' && 'Needs improvement'}
                    {validationStatus === 'error' && 'Analysis failed'}
                  </p>
                </div>
              </div>
              
              {lastValidation?.feedback && (
                <p className="text-xs text-secondary-700 mt-2">
                  {lastValidation.feedback}
                </p>
              )}

              {lastValidation?.suggestions && lastValidation.suggestions.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-secondary-800 mb-1">
                    Suggestions:
                  </p>
                  <ul className="text-xs text-secondary-700 space-y-1">
                    {lastValidation.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start space-x-1">
                        <span className="text-secondary-400 mt-0.5">•</span>
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}