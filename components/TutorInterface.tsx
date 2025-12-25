'use client';

import React, { useState, useCallback } from 'react';
import { Brain, Sparkles } from 'lucide-react';
import { TutorState, TutorChallenge, ValidationStatus, GenerateStepsRequest } from '@/types';
import StepManager from '@/components/StepManager';
import CanvasBoardSimple from '@/components/CanvasBoardSimple';
import { cn, generateId } from '@/lib/utils';

export default function TutorInterface() {
  const [tutorState, setTutorState] = useState<TutorState>({
    currentChallenge: null,
    currentStep: 0,
    validationStatus: 'idle',
    lastValidation: null,
    isGeneratingSteps: false,
    userInput: '',
    canvasData: null,
    uploadedImage: null,
    completedSteps: new Set(),
  });

  const [activeTab, setActiveTab] = useState<'canvas' | 'upload'>('canvas');
  const [topicInput, setTopicInput] = useState('');

  const generateChallenge = useCallback(async (topic: string) => {
    setTutorState(prev => ({ ...prev, isGeneratingSteps: true }));
    
    try {
      const request: GenerateStepsRequest = {
        topic,
        difficulty: 'beginner',
        stepCount: 5,
      };

      const response = await fetch('/api/generate-steps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) throw new Error('Failed to generate challenge');

      const challenge: TutorChallenge = await response.json();
      
      setTutorState(prev => ({
        ...prev,
        currentChallenge: challenge,
        currentStep: 0,
        isGeneratingSteps: false,
        validationStatus: 'idle',
        lastValidation: null,
        completedSteps: new Set(),
      }));
    } catch (error) {
      console.error('Error generating challenge:', error);
      setTutorState(prev => ({ ...prev, isGeneratingSteps: false }));
    }
  }, []);

  const validateCurrentWork = useCallback(async (imageData: string) => {
    if (!tutorState.currentChallenge) return;

    const currentStep = tutorState.currentChallenge.steps[tutorState.currentStep];
    if (!currentStep) return;

    setTutorState(prev => ({ ...prev, validationStatus: 'pending' }));

    try {
      const response = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stepId: currentStep.id,
          validationPrompt: currentStep.validationPrompt,
          imageData,
          type: activeTab,
        }),
      });

      if (!response.ok) throw new Error('Failed to validate work');

      const validationResult = await response.json();
      
      setTutorState(prev => ({
        ...prev,
        validationStatus: validationResult.status,
        lastValidation: validationResult,
        completedSteps: validationResult.isCorrect 
          ? new Set([...prev.completedSteps, currentStep.id])
          : prev.completedSteps,
        currentStep: validationResult.isCorrect 
          ? Math.min(prev.currentStep + 1, prev.currentChallenge?.steps.length || 0)
          : prev.currentStep,
      }));
    } catch (error) {
      console.error('Error validating work:', error);
      setTutorState(prev => ({ ...prev, validationStatus: 'error' }));
    }
  }, [tutorState.currentChallenge, tutorState.currentStep, activeTab]);

  const handleCanvasSubmit = useCallback((canvasDataURL: string) => {
    setTutorState(prev => ({ ...prev, canvasData: canvasDataURL }));
    validateCurrentWork(canvasDataURL);
  }, [validateCurrentWork]);

  const handleImageUpload = useCallback((file: File) => {
    setTutorState(prev => ({ ...prev, uploadedImage: file }));
    
    // Convert file to base64 for validation
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      validateCurrentWork(result);
    };
    reader.readAsDataURL(file);
  }, [validateCurrentWork]);

  const startNewChallenge = () => {
    if (!topicInput.trim()) return;
    generateChallenge(topicInput.trim());
    setTopicInput('');
  };

  if (!tutorState.currentChallenge) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-accent-50 via-primary-50 to-secondary-50 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-accent-500 to-primary-600 rounded-2xl mb-6">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-secondary-900 mb-4">
              Visual AI Tutor
            </h1>
            <p className="text-xl text-secondary-600 leading-relaxed">
              Learn through interactive visual challenges. Draw, create, and get instant AI feedback 
              on your understanding of complex topics.
            </p>
          </div>

          <div className="card p-8">
            <div className="mb-6">
              <label htmlFor="topic" className="block text-sm font-medium text-secondary-700 mb-3">
                What would you like to learn about?
              </label>
              <input
                id="topic"
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && startNewChallenge()}
                placeholder="e.g., The structure of an atom, How photosynthesis works, The water cycle..."
                className="input w-full"
                disabled={tutorState.isGeneratingSteps}
              />
            </div>
            
            <button
              onClick={startNewChallenge}
              disabled={!topicInput.trim() || tutorState.isGeneratingSteps}
              className={cn(
                "btn w-full py-4 text-base font-medium",
                tutorState.isGeneratingSteps
                  ? "bg-secondary-300 text-secondary-500 cursor-not-allowed"
                  : "btn-primary hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
              )}
            >
              {tutorState.isGeneratingSteps ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Creating Your Visual Challenge...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Learning Journey
                </div>
              )}
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-secondary-500">
              Powered by AI vision technology for instant feedback
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Header */}
      <header className="bg-white border-b border-secondary-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-accent-500 to-primary-600 rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-secondary-900">Visual AI Tutor</h1>
              <p className="text-sm text-secondary-600">{tutorState.currentChallenge.title}</p>
            </div>
          </div>
          
          <button
            onClick={() => setTutorState(prev => ({ ...prev, currentChallenge: null }))}
            className="btn btn-outline px-4 py-2"
          >
            New Topic
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Left Panel - StepManager */}
        <div className="w-96 bg-white border-r border-secondary-200 flex flex-col">
          <StepManager 
            challenge={tutorState.currentChallenge}
            currentStep={tutorState.currentStep}
            validationStatus={tutorState.validationStatus}
            lastValidation={tutorState.lastValidation}
            completedSteps={tutorState.completedSteps}
          />
        </div>

        {/* Right Panel - Workspace */}
        <div className="flex-1 flex flex-col">
          {/* Workspace Tabs */}
          <div className="bg-white border-b border-secondary-200 px-6 py-3">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('canvas')}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                  activeTab === 'canvas'
                    ? "bg-accent-100 text-accent-700 border border-accent-200"
                    : "text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50"
                )}
              >
                Digital Canvas
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                  activeTab === 'upload'
                    ? "bg-accent-100 text-accent-700 border border-accent-200"
                    : "text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50"
                )}
              >
                Photo Upload
              </button>
            </div>
          </div>

          {/* Workspace Content */}
          <div className="flex-1 p-6">
            <CanvasBoardSimple
              activeTab={activeTab}
              onCanvasSubmit={handleCanvasSubmit}
              onImageUpload={handleImageUpload}
              validationStatus={tutorState.validationStatus}
              isDisabled={tutorState.currentStep >= tutorState.currentChallenge.steps.length}
            />
          </div>
        </div>
      </div>
    </div>
  );
}