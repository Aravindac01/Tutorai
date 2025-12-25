'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Stage, Layer, Line, Circle, Rect } from 'react-konva';
import { 
  Palette, Download, RotateCcw, Upload, Camera, Send,
  Pen, Brush, Eraser, Square, Circle as CircleIcon, Minus
} from 'lucide-react';
import { ValidationStatus } from '@/types';
import { cn, DRAWING_TOOLS, PRESET_COLORS } from '@/lib/utils';
import Konva from 'konva';

interface CanvasBoardProps {
  activeTab: 'canvas' | 'upload';
  onCanvasSubmit: (dataURL: string) => void;
  onImageUpload: (file: File) => void;
  validationStatus: ValidationStatus;
  isDisabled?: boolean;
}

interface DrawingElement {
  tool: string;
  points?: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  stroke: string;
  strokeWidth: number;
  fill?: string;
}

const toolIcons = {
  pen: Pen,
  brush: Brush,
  eraser: Eraser,
  line: Minus,
  rectangle: Square,
  circle: CircleIcon,
};

export default function CanvasBoard({ 
  activeTab, 
  onCanvasSubmit, 
  onImageUpload, 
  validationStatus,
  isDisabled = false 
}: CanvasBoardProps) {
  const [elements, setElements] = useState<DrawingElement[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedTool, setSelectedTool] = useState(DRAWING_TOOLS[0]);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [draggedElement, setDraggedElement] = useState<number | null>(null);

  const stageRef = useRef<Konva.Stage>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update canvas size on container resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setStageSize({ 
          width: Math.max(width - 32, 400), 
          height: Math.max(height - 120, 400) 
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [activeTab]);

  const startDrawing = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (isDisabled) return;

    setIsDrawing(true);
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;

    const newElement: DrawingElement = {
      tool: selectedTool.type,
      stroke: selectedTool.type === 'eraser' ? '#ffffff' : strokeColor,
      strokeWidth: selectedTool.type === 'eraser' ? strokeWidth * 2 : strokeWidth,
    };

    if (selectedTool.type === 'pen' || selectedTool.type === 'brush' || selectedTool.type === 'eraser') {
      newElement.points = [pos.x, pos.y];
    } else {
      newElement.x = pos.x;
      newElement.y = pos.y;
      if (selectedTool.type === 'circle') {
        newElement.radius = 0;
      } else if (selectedTool.type === 'rectangle') {
        newElement.width = 0;
        newElement.height = 0;
      }
    }

    setElements(prev => [...prev, newElement]);
  }, [isDisabled, selectedTool, strokeColor, strokeWidth]);

  const draw = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || isDisabled) return;

    const stage = e.target.getStage();
    const point = stage?.getPointerPosition();
    if (!point) return;

    setElements(prev => {
      const newElements = [...prev];
      const lastElement = newElements[newElements.length - 1];

      if (selectedTool.type === 'pen' || selectedTool.type === 'brush' || selectedTool.type === 'eraser') {
        if (lastElement.points) {
          lastElement.points = lastElement.points.concat([point.x, point.y]);
        }
      } else if (selectedTool.type === 'circle' && lastElement.x !== undefined && lastElement.y !== undefined) {
        const radius = Math.sqrt(
          Math.pow(point.x - lastElement.x, 2) + Math.pow(point.y - lastElement.y, 2)
        );
        lastElement.radius = radius;
      } else if (selectedTool.type === 'rectangle' && lastElement.x !== undefined && lastElement.y !== undefined) {
        lastElement.width = point.x - lastElement.x;
        lastElement.height = point.y - lastElement.y;
      } else if (selectedTool.type === 'line') {
        lastElement.points = [lastElement.x!, lastElement.y!, point.x, point.y];
      }

      return newElements;
    });
  }, [isDrawing, isDisabled, selectedTool.type]);

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const clearCanvas = useCallback(() => {
    setElements([]);
  }, []);

  const downloadCanvas = useCallback(() => {
    if (!stageRef.current) return;
    
    const dataURL = stageRef.current.toDataURL({ pixelRatio: 2 });
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = dataURL;
    link.click();
  }, []);

  const submitCanvas = useCallback(() => {
    if (!stageRef.current) return;
    
    const dataURL = stageRef.current.toDataURL({ pixelRatio: 2 });
    onCanvasSubmit(dataURL);
  }, [onCanvasSubmit]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      onImageUpload(file);
    }
  }, [onImageUpload]);

  const renderElement = (element: DrawingElement, index: number) => {
    const commonProps = {
      key: index,
      stroke: element.stroke,
      strokeWidth: element.strokeWidth,
      fill: element.fill,
      draggable: !isDrawing,
      onDragStart: () => setDraggedElement(index),
      onDragEnd: () => setDraggedElement(null),
    };

    switch (element.tool) {
      case 'pen':
      case 'brush':
      case 'eraser':
        return (
          <Line
            {...commonProps}
            points={element.points || []}
            tension={0.5}
            lineCap="round"
            lineJoin="round"
            globalCompositeOperation={element.tool === 'eraser' ? 'destination-out' : 'source-over'}
          />
        );
      case 'circle':
        return (
          <Circle
            {...commonProps}
            x={element.x}
            y={element.y}
            radius={element.radius}
          />
        );
      case 'rectangle':
        return (
          <Rect
            {...commonProps}
            x={element.x}
            y={element.y}
            width={element.width}
            height={element.height}
          />
        );
      case 'line':
        return (
          <Line
            {...commonProps}
            points={element.points || []}
            lineCap="round"
          />
        );
      default:
        return null;
    }
  };

  if (activeTab === 'upload') {
    return (
      <div ref={containerRef} className="h-full flex items-center justify-center">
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
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Choose Photo
                </>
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
    <div ref={containerRef} className="h-full flex flex-col">
      {/* Drawing Tools */}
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
            {/* Stroke Width */}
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

            {/* Color Picker */}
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

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <button
              onClick={clearCanvas}
              className="btn btn-outline px-3 py-2 text-sm"
              disabled={isDisabled || elements.length === 0}
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Clear
            </button>
            
            <button
              onClick={downloadCanvas}
              className="btn btn-outline px-3 py-2 text-sm"
              disabled={isDisabled || elements.length === 0}
            >
              <Download className="w-4 h-4 mr-1" />
              Download
            </button>
          </div>

          <button
            onClick={submitCanvas}
            disabled={isDisabled || validationStatus === 'pending' || elements.length === 0}
            className={cn(
              "btn px-4 py-2 text-sm",
              isDisabled || elements.length === 0
                ? "bg-secondary-300 text-secondary-500 cursor-not-allowed"
                : "btn-primary"
            )}
          >
            {validationStatus === 'pending' ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Analyzing...
              </div>
            ) : (
              <>
                <Send className="w-4 h-4 mr-1" />
                Submit Drawing
              </>
            )}
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 bg-white border border-secondary-200 rounded-lg overflow-hidden">
        <Stage
          ref={stageRef}
          width={stageSize.width}
          height={stageSize.height}
          onMouseDown={startDrawing}
          onMousemove={draw}
          onMouseup={stopDrawing}
          className="cursor-crosshair"
        >
          <Layer>
            {elements.map((element, index) => renderElement(element, index))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}