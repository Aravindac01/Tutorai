'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Palette, Download, RotateCcw, Upload, Camera, Send,
  Pen, Brush, Eraser, Square, Circle as CircleIcon, Minus
} from 'lucide-react';
import { ValidationStatus } from '@/types';
import { cn, PRESET_COLORS } from '@/lib/utils';

interface CanvasBoardSimpleProps {
  activeTab: 'canvas' | 'upload';
  onCanvasSubmit: (dataURL: string) => void;
  onImageUpload: (file: File) => void;
  validationStatus: ValidationStatus;
  isDisabled?: boolean;
}

interface DrawingTool {
  name: string;
  type: 'pen' | 'brush' | 'eraser';
  color: string;
  size: number;
  icon: string;
}

const DRAWING_TOOLS: DrawingTool[] = [
  { name: 'Pen', type: 'pen', color: '#000000', size: 2, icon: 'Pen' },
  { name: 'Brush', type: 'brush', color: '#000000', size: 8, icon: 'Brush' },
  { name: 'Eraser', type: 'eraser', color: '#ffffff', size: 10, icon: 'Eraser' },
];

const toolIcons = {
  pen: Pen,
  brush: Brush,
  eraser: Eraser,
  line: Minus,
  rectangle: Square,
  circle: CircleIcon,
};

export default function CanvasBoardSimple({ 
  activeTab, 
  onCanvasSubmit, 
  onImageUpload, 
  validationStatus,
  isDisabled = false 
}: CanvasBoardSimpleProps) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedTool, setSelectedTool] = useState(DRAWING_TOOLS[0]);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = 800;
    canvas.height = 600;
    
    const context = canvas.getContext('2d');
    if (!context) return;

    context.scale(1, 1);
    context.lineCap = 'round';
    context.strokeStyle = strokeColor;
    context.lineWidth = strokeWidth;
    contextRef.current = context;

    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = selectedTool.type === 'eraser' ? '#ffffff' : strokeColor;
      contextRef.current.lineWidth = selectedTool.type === 'eraser' ? strokeWidth * 2 : strokeWidth;
      contextRef.current.globalCompositeOperation = selectedTool.type === 'eraser' ? 'destination-out' : 'source-over';
    }
  }, [selectedTool, strokeColor, strokeWidth]);

  const startDrawing = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDisabled) return;

    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    if (!canvas || !rect || !contextRef.current) return;

    setIsDrawing(true);
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    contextRef.current.beginPath();
    contextRef.current.moveTo(x, y);
  }, [isDisabled]);

  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || isDisabled) return;

    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    if (!canvas || !rect || !contextRef.current) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    contextRef.current.lineTo(x, y);
    contextRef.current.stroke();
  }, [isDrawing, isDisabled]);

  const stopDrawing = useCallback(() => {
    if (!contextRef.current) return;
    contextRef.current.closePath();
    setIsDrawing(false);
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !contextRef.current) return;

    contextRef.current.fillStyle = 'white';
    contextRef.current.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const downloadCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = canvas.toDataURL();
    link.click();
  }, []);

  const submitCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const dataURL = canvas.toDataURL('image/png');
    onCanvasSubmit(dataURL);
  }, [onCanvasSubmit]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      onImageUpload(file);
    }
  }, [onImageUpload]);

  if (activeTab === 'upload') {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="max-w-md w-full text-center">
          <div className="card p-8">
            <div className="mb-6">
              <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-accent-600" />
              </div>
              <h3 className="text-lg font-medium text-secondary-900 mb-2">
                Upload Your Creation
              </h3>
              <p className="text-sm text-secondary-600">
                Take a photo of your physical model, drawing, or creation and upload it for AI feedback.
              </p>
            </div>

            {uploadedFile && (
              <div className="mb-6 p-4 bg-success-50 border border-success-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Camera className="w-4 h-4 text-success-600" />
                  <span className="text-sm font-medium text-success-700">
                    {uploadedFile.name}
                  </span>
                </div>
                <p className="text-xs text-success-600 mt-1">
                  Ready for validation
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isDisabled}
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isDisabled || validationStatus === 'pending'}
              className={cn(
                "btn w-full mb-4",
                isDisabled 
                  ? "bg-secondary-300 text-secondary-500 cursor-not-allowed"
                  : "btn-primary"
              )}
            >
              {validationStatus === 'pending' ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </div>
              ) : (
                <div className="flex items-center">
                  <Upload className="w-4 h-4 mr-2" />
                  Choose Photo
                </div>
              )}
            </button>

            <p className="text-xs text-secondary-500">
              Supported formats: JPG, PNG, WebP (max 10MB)
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border border-secondary-200 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-secondary-700">Tools:</span>
            <div className="flex space-x-1">
              {DRAWING_TOOLS.map((tool) => {
                const IconComponent = toolIcons[tool.type as keyof typeof toolIcons];
                return (
                  <button
                    key={tool.type}
                    onClick={() => setSelectedTool(tool)}
                    className={cn(
                      "p-2 rounded-lg border transition-colors",
                      selectedTool.type === tool.type
                        ? "bg-accent-100 border-accent-300 text-accent-700"
                        : "border-secondary-200 text-secondary-600 hover:bg-secondary-50"
                    )}
                    title={tool.name}
                  >
                    <IconComponent className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-secondary-600">Size:</span>
              <input
                type="range"
                min="1"
                max="20"
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="w-16 h-2 bg-secondary-200 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs text-secondary-500 w-6">{strokeWidth}</span>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="w-8 h-8 rounded-lg border border-secondary-300 flex items-center justify-center"
                style={{ backgroundColor: strokeColor }}
              >
                <Palette className="w-4 h-4 text-white drop-shadow" />
              </button>
              
              {showColorPicker && (
                <div className="absolute top-10 right-0 bg-white border border-secondary-200 rounded-lg p-3 shadow-lg z-10">
                  <div className="grid grid-cols-5 gap-1">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => {
                          setStrokeColor(color);
                          setShowColorPicker(false);
                        }}
                        className={cn(
                          "w-6 h-6 rounded border-2 transition-transform hover:scale-110",
                          color === strokeColor ? "border-secondary-400" : "border-secondary-200"
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-secondary-200">
          <div className="flex space-x-2">
            <button
              onClick={clearCanvas}
              className="btn btn-outline px-3 py-2 text-sm"
              disabled={isDisabled}
              title="Clear the entire canvas"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Clear
            </button>
            
            <button
              onClick={downloadCanvas}
              className="btn btn-outline px-3 py-2 text-sm"
              disabled={isDisabled}
              title="Download your drawing as an image"
            >
              <Download className="w-4 h-4 mr-1" />
              Save
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-xs text-secondary-500">
              Tool: <span className="font-medium text-secondary-700">{selectedTool.name}</span>
            </div>
            
            <button
              onClick={submitCanvas}
              disabled={isDisabled || validationStatus === 'pending'}
              className={cn(
                "btn px-6 py-2 text-sm font-medium",
                isDisabled
                  ? "bg-secondary-300 text-secondary-500 cursor-not-allowed"
                  : "btn-primary shadow-sm hover:shadow-md transform hover:-translate-y-0.5 transition-all"
              )}
              title="Submit your drawing for AI feedback"
            >
              {validationStatus === 'pending' ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </div>
              ) : (
                <div className="flex items-center">
                  <Send className="w-4 h-4 mr-2" />
                  Submit Drawing
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white border border-secondary-200 rounded-lg overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="cursor-crosshair max-w-full max-h-full border border-secondary-200 rounded"
        />
      </div>
    </div>
  );
}