import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, X, Check, Edit3, RotateCcw, RotateCw, Download, Trash2, Type, Circle, Square, ArrowRight, Upload, Image as ImageIcon, Palette, Sliders, Undo2, Redo2, Move, MousePointer, PenTool, Minus, Plus, ExternalLink } from 'lucide-react';

interface ImageCaptureProps {
  onImageCaptured: (imageFile: File) => void;
  onClose: () => void;
  isOpen: boolean;
}

interface DrawingPoint {
  x: number;
  y: number;
  color: string;
  thickness: number;
  type: 'draw' | 'arrow' | 'rectangle' | 'circle' | 'line' | 'text';
  text?: string;
  size?: number;
  endX?: number;
  endY?: number;
  fontSize?: number;
  fontBold?: boolean;
  opacity?: number;
  arrowheadSize?: number;
  width?: number;
  height?: number;
  locked?: boolean;
  zIndex?: number;
}

const ImageCapture: React.FC<ImageCaptureProps> = ({ onImageCaptured, onClose, isOpen }) => {
  const [mode, setMode] = useState<'capture' | 'edit' | 'file'>('capture');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState('#FF0000');
  const [selectedThickness, setSelectedThickness] = useState(3);
  const [selectedSize, setSelectedSize] = useState(50);
  const [selectedFontSize, setSelectedFontSize] = useState(16);
  const [selectedOpacity, setSelectedOpacity] = useState(1);
  const [selectedArrowheadSize, setSelectedArrowheadSize] = useState(15);
  const [selectedFontBold, setSelectedFontBold] = useState(false);
  const [drawingMode, setDrawingMode] = useState<'select' | 'draw' | 'arrow' | 'rectangle' | 'circle' | 'line' | 'text'>('draw');
  const [drawings, setDrawings] = useState<DrawingPoint[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [textPosition, setTextPosition] = useState({ x: 0, y: 0 });
  const [currentShape, setCurrentShape] = useState<DrawingPoint | null>(null);
  const [selectedShape, setSelectedShape] = useState<number | null>(null);
  const [resizeHandle, setResizeHandle] = useState<'none' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w'>('none');
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [actionHistory, setActionHistory] = useState<DrawingPoint[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [canvasScale, setCanvasScale] = useState(1);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const colors = [
    '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', 
    '#00FFFF', '#FFA500', '#800080', '#000000', '#FFFFFF',
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];

  // Undo/Redo functionality
  const saveToHistory = useCallback((newDrawings: DrawingPoint[]) => {
    setActionHistory(prev => {
      const newHistory = [...prev.slice(0, historyIndex + 1), newDrawings];
      if (newHistory.length > 50) {
        newHistory.shift();
      }
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      setDrawings(actionHistory[historyIndex - 1]);
    }
  }, [historyIndex, actionHistory]);

  const redo = useCallback(() => {
    if (historyIndex < actionHistory.length - 1) {
      setHistoryIndex(prev => prev + 1);
      setDrawings(actionHistory[historyIndex + 1]);
    }
  }, [historyIndex, actionHistory]);

  // Webcam service for taking pictures
  const openWebcamToy = useCallback(() => {
    // Open Webcam Toy - popular webcam photo capture website
    const webcamToyUrl = 'https://webcamtoy.com/';
    window.open(webcamToyUrl, '_blank', 'width=1000,height=700');
  }, []);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const imageUrl = URL.createObjectURL(file);
      setCapturedImage(imageUrl);
      setMode('edit');
    }
  }, []);

  const capturePhoto = useCallback(() => {
    // This function is now replaced by external camera services
    // Users will take photos using external websites and then upload them
    console.log('Please use external camera services to take photos');
  }, []);

  // Drawing functions
  const startDrawing = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale - canvasOffset.x;
    const y = (e.clientY - rect.top) / canvasScale - canvasOffset.y;
    
    setIsDrawing(true);
    
    if (drawingMode === 'text') {
      setTextPosition({ x, y });
      setShowTextInput(true);
      return;
    }
    
    if (drawingMode === 'select') {
      return;
    }
    
    const newPoint: DrawingPoint = {
      x, y, 
      color: selectedColor, 
      thickness: selectedThickness, 
      type: drawingMode,
      opacity: selectedOpacity,
      zIndex: drawings.length
    };
    
    if (drawingMode === 'rectangle' || drawingMode === 'circle') {
      newPoint.size = selectedSize;
    } else if (drawingMode === 'arrow') {
      newPoint.arrowheadSize = selectedArrowheadSize;
    }
    
    setCurrentShape(newPoint);
    const newDrawings = [...drawings, newPoint];
    setDrawings(newDrawings);
    saveToHistory(newDrawings);
  }, [selectedColor, selectedThickness, selectedSize, selectedOpacity, selectedArrowheadSize, drawingMode, drawings, saveToHistory, canvasScale, canvasOffset]);

  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current || drawingMode === 'text' || drawingMode === 'select') return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale - canvasOffset.x;
    const y = (e.clientY - rect.top) / canvasScale - canvasOffset.y;
    
    if (drawingMode === 'draw' || drawingMode === 'line') {
      setDrawings(prev => [...prev, {
        x, y, color: selectedColor, thickness: selectedThickness, type: drawingMode, opacity: selectedOpacity
      }]);
    } else if (drawingMode === 'arrow' && currentShape) {
      setDrawings(prev => {
        const newDrawings = [...prev];
        const lastIndex = newDrawings.length - 1;
        if (lastIndex >= 0) {
          newDrawings[lastIndex] = {
            ...newDrawings[lastIndex],
            endX: x,
            endY: y
          };
        }
        return newDrawings;
      });
    } else if ((drawingMode === 'rectangle' || drawingMode === 'circle') && currentShape) {
      const size = Math.max(
        Math.abs(x - currentShape.x),
        Math.abs(y - currentShape.y)
      );
      
      setDrawings(prev => {
        const newDrawings = [...prev];
        const lastIndex = newDrawings.length - 1;
        if (lastIndex >= 0) {
          newDrawings[lastIndex] = {
            ...newDrawings[lastIndex],
            size: size
          };
        }
        return newDrawings;
      });
    }
  }, [isDrawing, selectedColor, selectedThickness, drawingMode, currentShape, canvasScale, canvasOffset, selectedOpacity]);

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
    setCurrentShape(null);
  }, []);

  const isPointInShape = useCallback((x: number, y: number, shape: DrawingPoint) => {
    if (shape.type === 'rectangle') {
      const size = shape.size || 50;
      return x >= shape.x - size/2 && x <= shape.x + size/2 &&
             y >= shape.y - size/2 && y <= shape.y + size/2;
    } else if (shape.type === 'circle') {
      const radius = (shape.size || 50) / 2;
      const distance = Math.sqrt((x - shape.x) ** 2 + (y - shape.y) ** 2);
      return distance <= radius;
    } else if (shape.type === 'text') {
      const fontSize = shape.fontSize || 16;
      const textWidth = shape.text ? shape.text.length * fontSize * 0.6 : 0;
      const textHeight = fontSize;
      return x >= shape.x && x <= shape.x + textWidth &&
             y >= shape.y - textHeight && y <= shape.y;
    }
    return false;
  }, []);

  const isPointInResizeHandle = useCallback((x: number, y: number, shape: DrawingPoint, handle: string) => {
    const handleSize = 8;
    
    if (shape.type === 'text' && shape.text) {
      const fontSize = shape.fontSize || 16;
      const textWidth = shape.text.length * fontSize * 0.6;
      const textHeight = fontSize;
      
      switch (handle) {
        case 'nw':
          return x >= shape.x - handleSize/2 && x <= shape.x + handleSize/2 &&
                 y >= shape.y - textHeight - handleSize/2 && y <= shape.y - textHeight + handleSize/2;
        case 'ne':
          return x >= shape.x + textWidth - handleSize/2 && x <= shape.x + textWidth + handleSize/2 &&
                 y >= shape.y - textHeight - handleSize/2 && y <= shape.y - textHeight + handleSize/2;
        case 'sw':
          return x >= shape.x - handleSize/2 && x <= shape.x + handleSize/2 &&
                 y >= shape.y - handleSize/2 && y <= shape.y + handleSize/2;
        case 'se':
          return x >= shape.x + textWidth - handleSize/2 && x <= shape.x + textWidth + handleSize/2 &&
                 y >= shape.y - handleSize/2 && y <= shape.y + handleSize/2;
        default:
          return false;
      }
    } else {
      const size = shape.size || 50;
      
      switch (handle) {
        case 'nw':
          return x >= shape.x - size/2 - handleSize/2 && x <= shape.x - size/2 + handleSize/2 &&
                 y >= shape.y - size/2 - handleSize/2 && y <= shape.y - size/2 + handleSize/2;
        case 'ne':
          return x >= shape.x + size/2 - handleSize/2 && x <= shape.x + size/2 + handleSize/2 &&
                 y >= shape.y - size/2 - handleSize/2 && y <= shape.y - size/2 + handleSize/2;
        case 'sw':
          return x >= shape.x - size/2 - handleSize/2 && x <= shape.x - size/2 + handleSize/2 &&
                 y >= shape.y + size/2 - handleSize/2 && y <= shape.y + size/2 + handleSize/2;
        case 'se':
          return x >= shape.x + size/2 - handleSize/2 && x <= shape.x + size/2 + handleSize/2 &&
                 y >= shape.y + size/2 - handleSize/2 && y <= shape.y + size/2 + handleSize/2;
        default:
          return false;
      }
    }
  }, []);

  const startShapeDrag = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || selectedShape === null) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale - canvasOffset.x;
    const y = (e.clientY - rect.top) / canvasScale - canvasOffset.y;
    
    const shape = drawings[selectedShape];
    const offsetX = x - shape.x;
    const offsetY = y - shape.y;
    
    setDragOffset({ x: offsetX, y: offsetY });
    setIsDragging(true);
  }, [selectedShape, drawings, canvasScale, canvasOffset]);

  const handleShapeDrag = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || selectedShape === null || !isDragging) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale - canvasOffset.x;
    const y = (e.clientY - rect.top) / canvasScale - canvasOffset.y;
    
    setDrawings(prev => {
      const newDrawings = [...prev];
      const shape = newDrawings[selectedShape];
      
      newDrawings[selectedShape] = {
        ...shape,
        x: x - dragOffset.x,
        y: y - dragOffset.y
      };
      
      return newDrawings;
    });
  }, [selectedShape, isDragging, dragOffset, canvasScale, canvasOffset]);

  const handleShapeResize = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || selectedShape === null || resizeHandle === 'none') return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale - canvasOffset.x;
    const y = (e.clientY - rect.top) / canvasScale - canvasOffset.y;
    
    setDrawings(prev => {
      const newDrawings = [...prev];
      const shape = newDrawings[selectedShape];
      
      if (shape.type === 'rectangle' || shape.type === 'circle') {
        const distance = Math.sqrt((x - shape.x) ** 2 + (y - shape.y) ** 2);
        const newSize = Math.max(20, distance * 2);
        
        newDrawings[selectedShape] = {
          ...shape,
          size: newSize
        };
      } else if (shape.type === 'text') {
        // For text, we'll adjust font size based on distance from center
        const distance = Math.sqrt((x - shape.x) ** 2 + (y - shape.y) ** 2);
        const newFontSize = Math.max(8, Math.min(72, Math.round(distance / 2)));
        
        newDrawings[selectedShape] = {
          ...shape,
          fontSize: newFontSize
        };
      }
      
      return newDrawings;
    });
  }, [selectedShape, resizeHandle, canvasScale, canvasOffset]);

  const handleShapeClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale - canvasOffset.x;
    const y = (e.clientY - rect.top) / canvasScale - canvasOffset.y;
    
    // Check if clicking on resize handles of selected shape
    if (selectedShape !== null) {
      const selectedShapeData = drawings[selectedShape];
      const handles = ['nw', 'ne', 'sw', 'se'];
      
      for (const handle of handles) {
        if (isPointInResizeHandle(x, y, selectedShapeData, handle)) {
          setResizeHandle(handle as any);
          return;
        }
      }
    }
    
    // Check if clicking on any shape
    for (let i = drawings.length - 1; i >= 0; i--) {
      const shape = drawings[i];
      if (shape.type === 'rectangle' || shape.type === 'circle' || shape.type === 'text') {
        if (isPointInShape(x, y, shape)) {
          setSelectedShape(i);
          setResizeHandle('none');
          return;
        }
      }
    }
    
    // If not clicking on any shape, deselect
    setSelectedShape(null);
    setResizeHandle('none');
    setIsDragging(false);
  }, [drawings, isPointInShape, isPointInResizeHandle, selectedShape, canvasScale, canvasOffset]);

  const addText = useCallback(() => {
    if (textInput.trim()) {
      setDrawings(prev => [...prev, {
        x: textPosition.x,
        y: textPosition.y,
        color: selectedColor,
        thickness: selectedThickness,
        type: 'text',
        text: textInput,
        fontSize: selectedFontSize,
        fontBold: selectedFontBold,
        opacity: selectedOpacity
      }]);
      setTextInput('');
      setShowTextInput(false);
    }
  }, [textInput, textPosition, selectedColor, selectedThickness, selectedFontSize, selectedFontBold, selectedOpacity]);

  const renderDrawings = useCallback(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (capturedImage) {
      const img = new Image();
      img.onload = () => {
        ctx.save();
        ctx.translate(canvasOffset.x, canvasOffset.y);
        ctx.scale(canvasScale, canvasScale);
        ctx.drawImage(img, 0, 0, canvas.width / canvasScale, canvas.height / canvasScale);
        
        drawings.forEach((point, index) => {
          ctx.globalAlpha = point.opacity || selectedOpacity;
          ctx.strokeStyle = point.color;
          ctx.fillStyle = point.color;
          ctx.lineWidth = point.thickness;
          ctx.lineCap = 'round';
          
          if (point.type === 'draw' && index > 0) {
            const prevPoint = drawings[index - 1];
            if (prevPoint.type === 'draw') {
              ctx.beginPath();
              ctx.moveTo(prevPoint.x, prevPoint.y);
              ctx.lineTo(point.x, point.y);
              ctx.stroke();
            }
          } else if (point.type === 'arrow' && point.endX !== undefined && point.endY !== undefined) {
            const headLength = point.arrowheadSize || selectedArrowheadSize;
            const angle = Math.atan2(point.endY - point.y, point.endX - point.x);
            
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(point.endX, point.endY);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(point.endX, point.endY);
            ctx.lineTo(point.endX - headLength * Math.cos(angle - Math.PI / 6),
                      point.endY - headLength * Math.sin(angle - Math.PI / 6));
            ctx.moveTo(point.endX, point.endY);
            ctx.lineTo(point.endX - headLength * Math.cos(angle + Math.PI / 6),
                      point.endY - headLength * Math.sin(angle + Math.PI / 6));
            ctx.stroke();
          } else if (point.type === 'rectangle') {
            const size = point.size || 50;
            ctx.strokeRect(point.x - size/2, point.y - size/2, size, size);
            
            if (selectedShape === index) {
              ctx.strokeStyle = '#0066FF';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 5]);
              ctx.strokeRect(point.x - size/2, point.y - size/2, size, size);
              ctx.setLineDash([]);
              
              const handleSize = 8;
              ctx.fillStyle = '#0066FF';
              ctx.fillRect(point.x - size/2 - handleSize/2, point.y - size/2 - handleSize/2, handleSize, handleSize);
              ctx.fillRect(point.x + size/2 - handleSize/2, point.y - size/2 - handleSize/2, handleSize, handleSize);
              ctx.fillRect(point.x - size/2 - handleSize/2, point.y + size/2 - handleSize/2, handleSize, handleSize);
              ctx.fillRect(point.x + size/2 - handleSize/2, point.y + size/2 - handleSize/2, handleSize, handleSize);
              
              ctx.strokeStyle = point.color;
              ctx.fillStyle = point.color;
              ctx.lineWidth = point.thickness;
            }
          } else if (point.type === 'circle') {
            const radius = (point.size || 50) / 2;
            ctx.beginPath();
            ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
            ctx.stroke();
            
            if (selectedShape === index) {
              ctx.strokeStyle = '#0066FF';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 5]);
              ctx.beginPath();
              ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
              ctx.stroke();
              ctx.setLineDash([]);
              
              const handleSize = 8;
              ctx.fillStyle = '#0066FF';
              ctx.fillRect(point.x - radius - handleSize/2, point.y - radius - handleSize/2, handleSize, handleSize);
              ctx.fillRect(point.x + radius - handleSize/2, point.y - radius - handleSize/2, handleSize, handleSize);
              ctx.fillRect(point.x - radius - handleSize/2, point.y + radius - handleSize/2, handleSize, handleSize);
              ctx.fillRect(point.x + radius - handleSize/2, point.y + radius - handleSize/2, handleSize, handleSize);
              
              ctx.strokeStyle = point.color;
              ctx.fillStyle = point.color;
              ctx.lineWidth = point.thickness;
            }
          } else if (point.type === 'text' && point.text) {
            const fontSize = point.fontSize || selectedFontSize;
            ctx.font = `${point.fontBold ? 'bold' : 'normal'} ${fontSize}px Arial`;
            ctx.fillText(point.text, point.x, point.y);
            
            if (selectedShape === index) {
              // Draw selection border around text
              const textMetrics = ctx.measureText(point.text);
              const textWidth = textMetrics.width;
              const textHeight = fontSize;
              
              ctx.strokeStyle = '#0066FF';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 5]);
              ctx.strokeRect(point.x - 2, point.y - textHeight - 2, textWidth + 4, textHeight + 4);
              ctx.setLineDash([]);
              
              // Draw resize handles
              const handleSize = 6;
              ctx.fillStyle = '#0066FF';
              ctx.fillRect(point.x - handleSize/2, point.y - textHeight - handleSize/2, handleSize, handleSize); // Top-left
              ctx.fillRect(point.x + textWidth - handleSize/2, point.y - textHeight - handleSize/2, handleSize, handleSize); // Top-right
              ctx.fillRect(point.x - handleSize/2, point.y - handleSize/2, handleSize, handleSize); // Bottom-left
              ctx.fillRect(point.x + textWidth - handleSize/2, point.y - handleSize/2, handleSize, handleSize); // Bottom-right
              
              ctx.strokeStyle = point.color;
              ctx.fillStyle = point.color;
              ctx.lineWidth = point.thickness;
            }
          }
        });
        ctx.restore();
      };
      img.src = capturedImage;
    }
  }, [capturedImage, drawings, selectedFontSize, selectedShape, selectedOpacity, selectedArrowheadSize, canvasScale, canvasOffset]);

  const saveImage = useCallback(() => {
    if (canvasRef.current) {
      canvasRef.current.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `edited-image-${Date.now()}.jpg`, { type: 'image/jpeg' });
          onImageCaptured(file);
          onClose();
        }
      }, 'image/jpeg', 0.9);
    }
  }, [onImageCaptured, onClose]);

  useEffect(() => {
    // No camera initialization needed for external services
  }, []);

  useEffect(() => {
    renderDrawings();
  }, [renderDrawings]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {mode === 'capture' ? '📸 Webcam Capture' : mode === 'file' ? '📁 Upload Image' : '✏️ Image Editor'}
            </h2>
            {mode === 'capture' && (
              <div className="flex gap-2">
                <button className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium shadow-lg hover:bg-green-700 transition-all">
                  📸 Webcam
                </button>
                <button
                  onClick={() => setMode('file')}
                  className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-all"
                >
                  📁 Upload
                </button>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-3 hover:bg-gray-100 rounded-full transition-all"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Webcam Services Mode */}
        {mode === 'capture' && (
          <div className="p-6">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-8">
              <div className="text-center mb-8">
                <div className="text-green-500 text-8xl mb-6">📸</div>
                <h3 className="text-green-600 font-bold text-2xl mb-3">Take Photos with Webcam Services</h3>
                <p className="text-green-500 text-lg mb-6">
              
                </p>
              </div>
              
              <div className="flex justify-center mb-8">
                {/* Webcam Toy Option */}
                <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-all border border-gray-200 max-w-md">
                  <div className="text-center">
                    <div className="text-6xl mb-6">🎭</div>
                    <h4 className="text-xl font-semibold text-gray-800 mb-3">Webcam Toy</h4>
                    <p className="text-gray-600 text-sm mb-6">
                      Fun webcam photo capture with filters and effects
                    </p>
                    <button
                      onClick={openWebcamToy}
                      className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all font-medium flex items-center justify-center gap-3 text-lg"
                    >
                      <ExternalLink className="w-5 h-5" />
                      Open Webcam Toy
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="text-blue-600 text-xl">💡</div>
                  <div>
                    <h5 className="text-blue-800 font-semibold mb-2">Quick Workflow:</h5>
                    <ol className="text-blue-700 text-sm space-y-1">
                      <li>1. Click any webcam service above to open it in a new tab</li>
                      <li>2. Take your photo using the webcam service</li>
                      <li>3. Download or save the photo to your device</li>
                      <li>4. Come back here and click "Upload & Edit" to start editing immediately</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setMode('file')}
                  className="px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-medium flex items-center gap-2"
                >
                  <Upload className="w-5 h-5" />
                  Upload & Edit
                </button>
                <button
                  onClick={onClose}
                  className="px-8 py-4 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* File Upload Mode */}
        {mode === 'file' && (
          <div className="p-6">
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setMode('capture')}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-all"
              >
                📷 Camera
              </button>
              <button className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium">
                📁 Upload
              </button>
            </div>
            
            <div className="w-full h-96 bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center hover:border-blue-400 transition-all">
              <div className="text-center">
                <div className="text-gray-400 text-8xl mb-6">📁</div>
                <h3 className="text-gray-600 font-bold text-xl mb-2">Upload Image</h3>
                <p className="text-gray-500 text-sm mb-6">Select an image file to upload and edit</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer inline-block font-medium transition-all shadow-lg"
                >
                  Choose File
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Edit Mode */}
        {mode === 'edit' && capturedImage && (
          <div className="flex h-[calc(95vh-120px)]">
            {/* Toolbar */}
            <div className="w-80 bg-gray-50 border-r border-gray-200 p-4 overflow-y-auto">
              <div className="space-y-6">
                {/* Tools */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <PenTool className="w-5 h-5" />
                    Drawing Tools
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setDrawingMode('select');
                        setSelectedShape(null);
                      }}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        drawingMode === 'select' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      title="Select, move and resize shapes"
                    >
                      <MousePointer className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Select</span>
                    </button>
                    <button
                      onClick={() => setDrawingMode('draw')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        drawingMode === 'draw' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      title="Freehand drawing"
                    >
                      <PenTool className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Draw</span>
                    </button>
                    <button
                      onClick={() => setDrawingMode('line')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        drawingMode === 'line' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      title="Draw straight lines"
                    >
                      <Minus className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Line</span>
                    </button>
                    <button
                      onClick={() => setDrawingMode('arrow')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        drawingMode === 'arrow' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      title="Draw arrows"
                    >
                      <ArrowRight className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Arrow</span>
                    </button>
                    <button
                      onClick={() => setDrawingMode('rectangle')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        drawingMode === 'rectangle' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      title="Draw rectangles"
                    >
                      <Square className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Rectangle</span>
                    </button>
                    <button
                      onClick={() => setDrawingMode('circle')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        drawingMode === 'circle' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      title="Draw circles"
                    >
                      <Circle className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Circle</span>
                    </button>
                    <button
                      onClick={() => setDrawingMode('text')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        drawingMode === 'text' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      title="Add text"
                    >
                      <Type className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Text</span>
                    </button>
                  </div>
                </div>

                {/* Color Picker */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Palette className="w-5 h-5" />
                    Colors
                  </h3>
                  <div className="grid grid-cols-5 gap-2">
                    {colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${
                          selectedColor === color ? 'border-blue-500 scale-110' : 'border-gray-200'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                  <div className="mt-3">
                    <input
                      type="color"
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="w-full h-10 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Brush Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Sliders className="w-5 h-5" />
                    Brush Settings
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Thickness: {selectedThickness}px
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="20"
                        value={selectedThickness}
                        onChange={(e) => setSelectedThickness(parseInt(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Opacity: {Math.round(selectedOpacity * 100)}%
                      </label>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.1"
                        value={selectedOpacity}
                        onChange={(e) => setSelectedOpacity(parseFloat(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    {(drawingMode === 'rectangle' || drawingMode === 'circle') && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Size: {selectedSize}px
                        </label>
                        <input
                          type="range"
                          min="10"
                          max="300"
                          value={selectedSize}
                          onChange={(e) => setSelectedSize(parseInt(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    )}
                    {drawingMode === 'arrow' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Arrowhead Size: {selectedArrowheadSize}px
                        </label>
                        <input
                          type="range"
                          min="5"
                          max="30"
                          value={selectedArrowheadSize}
                          onChange={(e) => setSelectedArrowheadSize(parseInt(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    )}
                    {drawingMode === 'text' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Font Size: {selectedFontSize}px
                          </label>
                          <input
                            type="range"
                            min="8"
                            max="72"
                            value={selectedFontSize}
                            onChange={(e) => setSelectedFontSize(parseInt(e.target.value))}
                            className="w-full"
                          />
                        </div>
                        <div>
                          <label className="inline-flex items-center">
                            <input
                              type="checkbox"
                              checked={selectedFontBold}
                              onChange={(e) => setSelectedFontBold(e.target.checked)}
                              className="rounded text-blue-600"
                            />
                            <span className="ml-2 text-sm text-gray-700">Bold</span>
                          </label>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* History */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Undo2 className="w-5 h-5" />
                    History
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={undo}
                      disabled={historyIndex <= 0}
                      className={`px-4 py-2 rounded-lg border transition-all flex-1 ${
                        historyIndex <= 0
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
                      }`}
                    >
                      <Undo2 className="w-5 h-5 inline mr-2" />
                      Undo
                    </button>
                    <button
                      onClick={redo}
                      disabled={historyIndex >= actionHistory.length - 1}
                      className={`px-4 py-2 rounded-lg border transition-all flex-1 ${
                        historyIndex >= actionHistory.length - 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
                      }`}
                    >
                      <Redo2 className="w-5 h-5 inline mr-2" />
                      Redo
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Sliders className="w-5 h-5" />
                    Actions
                  </h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setDrawings([]);
                        setActionHistory([]);
                        setHistoryIndex(-1);
                      }}
                      className="w-full px-4 py-2 bg-red-50 text-red-600 rounded-lg border border-red-200 hover:bg-red-100 transition-all flex items-center justify-center"
                    >
                      <Trash2 className="w-5 h-5 mr-2" />
                      Clear Canvas
                    </button>
                    <button
                      onClick={saveImage}
                      className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center justify-center font-medium"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Save Image
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 relative overflow-auto bg-gray-100">
              <div className="absolute inset-0 flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={600}
                  onMouseDown={(e) => {
                    if (drawingMode === 'select') {
                      handleShapeClick(e);
                      if (selectedShape !== null && resizeHandle === 'none') {
                        startShapeDrag(e);
                      }
                    } else {
                      startDrawing(e);
                    }
                  }}
                  onMouseMove={(e) => {
                    if (isDragging) {
                      handleShapeDrag(e);
                    } else if (resizeHandle !== 'none') {
                      handleShapeResize(e);
                    } else if (isDrawing) {
                      draw(e);
                    }
                  }}
                  onMouseUp={(e) => {
                    if (isDrawing) {
                      stopDrawing();
                    }
                    if (isDragging) {
                      setIsDragging(false);
                      saveToHistory(drawings);
                    }
                    if (resizeHandle !== 'none') {
                      setResizeHandle('none');
                      saveToHistory(drawings);
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (isDrawing) {
                      stopDrawing();
                    }
                    if (isDragging) {
                      setIsDragging(false);
                      saveToHistory(drawings);
                    }
                    if (resizeHandle !== 'none') {
                      setResizeHandle('none');
                      saveToHistory(drawings);
                    }
                  }}
                  className={`bg-white shadow-md ${
                    isDragging ? 'cursor-grabbing' : 
                    resizeHandle !== 'none' ? 'cursor-nw-resize' :
                    drawingMode === 'select' ? 'cursor-pointer' : 
                    'cursor-crosshair'
                  }`}
                />
              </div>

              {/* Text Input Modal */}
              {showTextInput && (
                <div
                  className="absolute bg-white p-4 rounded-lg shadow-xl border border-gray-200"
                  style={{
                    left: `${textPosition.x * canvasScale + canvasOffset.x}px`,
                    top: `${textPosition.y * canvasScale + canvasOffset.y}px`,
                    transform: 'translateY(-100%)'
                  }}
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Enter text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={addText}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => setShowTextInput(false)}
                      className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageCapture;