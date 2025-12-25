import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${remainingSeconds}s`;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string = 'drawing.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL();
  link.click();
}

export function resizeImage(file: File, maxWidth: number = 800, maxHeight: number = 600): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and resize
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };

    img.src = URL.createObjectURL(file);
  });
}

export function validateStepProgress(completedSteps: Set<string>, currentStep: number, totalSteps: number): boolean {
  return completedSteps.size >= currentStep && currentStep <= totalSteps;
}

export function calculateProgress(completedSteps: Set<string>, totalSteps: number): number {
  return Math.round((completedSteps.size / totalSteps) * 100);
}

export const DRAWING_TOOLS = [
  { name: 'Pen', type: 'pen', color: '#000000', size: 2, icon: 'Pen' },
  { name: 'Brush', type: 'brush', color: '#000000', size: 8, icon: 'Brush' },
  { name: 'Eraser', type: 'eraser', color: '#ffffff', size: 10, icon: 'Eraser' },
  { name: 'Line', type: 'line', color: '#000000', size: 2, icon: 'Minus' },
  { name: 'Rectangle', type: 'rectangle', color: '#000000', size: 2, icon: 'Square' },
  { name: 'Circle', type: 'circle', color: '#000000', size: 2, icon: 'Circle' },
] as const;

export const PRESET_COLORS = [
  '#000000', // Black
  '#dc2626', // Red
  '#16a34a', // Green
  '#2563eb', // Blue
  '#ca8a04', // Yellow
  '#9333ea', // Purple
  '#ea580c', // Orange
  '#0891b2', // Cyan
  '#be123c', // Rose
  '#374151', // Gray
];