export interface TutorStep {
  id: string;
  title: string;
  description: string;
  instruction: string;
  hint: string;
  validationPrompt: string;
  expectedElements: string[];
  order: number;
}

export interface TutorChallenge {
  id: string;
  topic: string;
  title: string;
  description: string;
  steps: TutorStep[];
  estimatedTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export type ValidationStatus = 'idle' | 'pending' | 'success' | 'needs-revision' | 'error';

export interface ValidationResult {
  status: ValidationStatus;
  feedback: string;
  score: number;
  suggestions: string[];
  isCorrect: boolean;
}

export interface TutorState {
  currentChallenge: TutorChallenge | null;
  currentStep: number;
  validationStatus: ValidationStatus;
  lastValidation: ValidationResult | null;
  isGeneratingSteps: boolean;
  userInput: string;
  canvasData: string | null;
  uploadedImage: File | null;
  completedSteps: Set<string>;
}

export interface CanvasDrawing {
  lines: {
    tool: string;
    points: number[];
    stroke: string;
    strokeWidth: number;
  }[];
  shapes: {
    type: 'rectangle' | 'circle' | 'line';
    x: number;
    y: number;
    width?: number;
    height?: number;
    radius?: number;
    stroke: string;
    fill?: string;
  }[];
}

export interface DrawingTool {
  name: string;
  type: 'pen' | 'brush' | 'eraser' | 'line' | 'rectangle' | 'circle';
  color: string;
  size: number;
  icon: string;
}

export interface AIProvider {
  name: 'openai' | 'gemini';
  model: string;
  apiKey: string;
}

export interface GenerateStepsRequest {
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  stepCount?: number;
}

export interface ValidateWorkRequest {
  stepId: string;
  validationPrompt: string;
  imageData: string; // base64 encoded image
  type: 'canvas' | 'upload';
}