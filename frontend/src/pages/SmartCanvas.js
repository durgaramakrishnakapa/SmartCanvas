import React, { useRef, useEffect, useState, useCallback } from 'react';
import { smartCanvasAPI, handleAPIError } from '../services/api';
import HealthCheck from '../components/HealthCheck';

const SmartCanvas = ({ onBack }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState('pen');
  const [currentColor, setCurrentColor] = useState('#ec4899');
  const [brushSize, setBrushSize] = useState(3);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });
  // Shape management
  const [shapes, setShapes] = useState([]); // Array of shape objects

  // AI Solver states
  const [isSolving, setIsSolving] = useState(false);
  const [solution, setSolution] = useState(null);
  const [error, setError] = useState(null);
  const [isAPIHealthy, setIsAPIHealthy] = useState(true);

  // Responsive states
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [showMobileToolbar, setShowMobileToolbar] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const colors = [
    { name: 'Pink', value: '#ec4899' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Green', value: '#10b981' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Red', value: '#ef4444' },
    { name: 'White', value: '#ffffff' }
  ];

  const tools = [
    { name: 'pen', icon: '✏️', label: 'Pen' },
    { name: 'eraser', icon: '🧽', label: 'Eraser' }
  ];

  // Detect device type and screen size
  useEffect(() => {
    const checkDeviceType = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };

    checkDeviceType();
    window.addEventListener('resize', checkDeviceType);
    return () => window.removeEventListener('resize', checkDeviceType);
  }, []);

  // Initialize canvas and handle resizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Set canvas size - simplified without auto black fill
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      
      // Only resize if canvas size is actually different
      if (canvas.width !== rect.width * window.devicePixelRatio || 
          canvas.height !== rect.height * window.devicePixelRatio) {
        
        // Store current canvas content
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

        // Set default styles without filling with black
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Only restore content if it existed
        if (imageData.width > 0 && imageData.height > 0) {
          ctx.putImageData(imageData, 0, 0);
        }
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // Don't resize canvas when solution changes - keep it simple
  // Canvas content will be preserved naturally

  // Simplified redraw - no longer needed for shapes
  const redrawCanvas = useCallback(() => {
    // This function is kept for compatibility but shapes are removed
    // Canvas content is preserved naturally
  }, []);

  // Shape drawing removed - only pen and eraser now



  // Get mouse/touch position - Fixed coordinate calculation
  const getPosition = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX);
    const clientY = e.clientY || (e.touches && e.touches[0]?.clientY);

    // Calculate position relative to canvas display size (not internal size)
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX / window.devicePixelRatio,
      y: (clientY - rect.top) * scaleY / window.devicePixelRatio
    };
  }, []);

  // Start drawing
  const startDrawing = useCallback((e) => {
    e.preventDefault();
    const pos = getPosition(e);
    setLastPosition(pos);
    setIsDrawing(true);

    if (currentTool === 'pen') {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    }
  }, [getPosition, currentTool]);

  // Simplified draw function - only pen and eraser
  const draw = useCallback((e) => {
    if (!isDrawing) return;
    e.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPosition(e);

    if (currentTool === 'pen') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, brushSize * 2, 0, 2 * Math.PI);
      ctx.fill();
    }

    setLastPosition(pos);
  }, [isDrawing, getPosition, currentTool, currentColor, brushSize, lastPosition]);

  // Simplified stop drawing - no shapes
  const stopDrawing = useCallback((e) => {
    if (!isDrawing) return;
    e.preventDefault();
    setIsDrawing(false);
  }, [isDrawing]);



  // Clear everything - canvas and solution
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Reinitialize the canvas completely
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();

    // Reset canvas size and scaling
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Set default styles and fill with black
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clear the solution sidebar
    setSolution(null);
    setShowSolution(false);

    // Clear any errors
    setError(null);

    console.log('🧹 Canvas cleared!');
  };

  // Convert canvas to base64 for API
  const canvasToBase64 = useCallback(() => {
    const canvas = canvasRef.current;
    return canvas.toDataURL('image/png');
  }, []);

  // Solve with AI
  const solveWithAI = async () => {
    setIsSolving(true);
    setError(null);
    // Don't clear previous solution to avoid screen clearing

    try {
      // Convert canvas to base64 image
      const base64Image = canvasToBase64();

      if (!base64Image) {
        throw new Error('Failed to capture canvas image');
      }

      console.log('Sending base64 image to backend...');

      // Send to backend API
      const result = await smartCanvasAPI.solveProblem(base64Image);

      if (result.success) {
        setSolution(result);
        // Automatically show solution on mobile
        if (isMobile) {
          setShowSolution(true);
        }
      } else {
        setError(result.error || 'Failed to solve problem');
      }
    } catch (err) {
      setError(handleAPIError(err));
    } finally {
      setIsSolving(false);
    }
  };

  // Auto-show solution on mobile when solution is received
  useEffect(() => {
    if (solution && isMobile) {
      setShowSolution(true);
    }
  }, [solution, isMobile]);

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {[...Array(isMobile ? 10 : 20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/10 rounded-full animate-particle-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`,
              animationDuration: `${3 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Header - Responsive */}
      <header className="relative z-10 bg-white/5 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 py-2 sm:py-4">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            {isMobile && (
              <button
                onClick={() => setShowMobileToolbar(!showMobileToolbar)}
                className="p-2 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-all duration-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}

            <div className="text-center flex-1">
              <h1 className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-bold text-white`}>
                <span className="bg-gradient-to-r from-pink-400 to-pink-500 bg-clip-text text-transparent">
                  Smart Canvas
                </span>
              </h1>
              {!isMobile && (
                <div className="flex items-center justify-center space-x-2 sm:space-x-4 mt-1">
                  <p className="text-gray-300 text-xs sm:text-sm">Draw, create, and explore with AI</p>
                  <HealthCheck onHealthChange={setIsAPIHealthy} />
                </div>
              )}
            </div>

            <div className="flex items-center space-x-1 sm:space-x-3">
              {/* Green button to view recent solution on mobile */}
              {isMobile && solution && !showSolution && (
                <button
                  onClick={() => setShowSolution(true)}
                  className="p-2 bg-gradient-to-r from-green-400 to-green-500 text-white rounded-lg hover:opacity-90 transition-all duration-300"
                  title="View recent solution"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </button>
              )}

              <button
                onClick={clearCanvas}
                className={`${isMobile ? 'p-2' : 'px-3 py-2'} bg-gradient-to-r from-red-400 to-red-500 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-xs sm:text-sm font-medium`}
                title="Clear canvas and solution"
              >
                {isMobile ? '🗑️' : 'Clear 🗑️'}
              </button>

              <button
                onClick={solveWithAI}
                disabled={isSolving || !isAPIHealthy}
                className={`${isMobile ? 'p-2' : 'px-3 py-2'} bg-gradient-to-r from-purple-400 to-purple-500 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-xs sm:text-sm font-medium ${isSolving || !isAPIHealthy ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                title={!isAPIHealthy ? 'AI service is offline' : 'Solve the problem using AI'}
              >
                {isSolving ? (
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    {!isMobile && <span>Solving...</span>}
                  </div>
                ) : (
                  isMobile ? '🧠' : 'Solve 🧠'
                )}
              </button>
            </div>
          </div>
          
          {/* Mobile Health Check */}
          {isMobile && (
            <div className="flex justify-center mt-2">
              <HealthCheck onHealthChange={setIsAPIHealthy} />
            </div>
          )}
        </div>
      </header>

      {/* Mobile Toolbar Overlay */}
      {isMobile && showMobileToolbar && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={() => setShowMobileToolbar(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white/10 backdrop-blur-lg border-t border-white/10 p-4" onClick={(e) => e.stopPropagation()}>
            {/* Tools Row */}
            <div className="flex justify-center space-x-3 mb-4">
              {tools.map((tool) => (
                <button
                  key={tool.name}
                  onClick={() => {
                    setCurrentTool(tool.name);
                    setShowMobileToolbar(false);
                  }}
                  className={`w-12 h-12 rounded-lg flex items-center justify-center text-lg transition-all duration-300 ${currentTool === tool.name
                    ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/30'
                    : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                    }`}
                  title={tool.label}
                >
                  {tool.icon}
                </button>
              ))}
            </div>

            {/* Colors Row */}
            <div className="flex justify-center space-x-2 mb-4">
              {colors.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setCurrentColor(color.value)}
                  className={`w-8 h-8 rounded-full border-2 transition-all duration-300 ${currentColor === color.value
                    ? 'border-white shadow-lg scale-110'
                    : 'border-white/30 hover:border-white/60 hover:scale-105'
                    }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>

            {/* Brush Size */}
            <div className="flex items-center justify-center space-x-4">
              <span className="text-white/70 text-sm">Size:</span>
              <input
                type="range"
                min="1"
                max="20"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="flex-1 max-w-32 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #ec4899 0%, #ec4899 ${(brushSize / 20) * 100}%, rgba(255,255,255,0.2) ${(brushSize / 20) * 100}%, rgba(255,255,255,0.2) 100%)`
                }}
              />
              <span className="text-white/70 text-sm w-6">{brushSize}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Responsive Layout */}
      <div className={`relative z-10 flex ${isMobile ? 'flex-col' : ''} ${isMobile ? 'h-[calc(100vh-120px)]' : 'h-[calc(100vh-80px)]'}`}>
        {/* Desktop/Tablet Toolbar */}
        {!isMobile && (
          <div className={`${isTablet ? 'w-16' : 'w-20'} bg-white/5 backdrop-blur-sm border-r border-white/10 flex flex-col items-center py-4 space-y-3`}>
            {/* Tools */}
            <div className="space-y-2">
              {tools.map((tool) => (
                <button
                  key={tool.name}
                  onClick={() => setCurrentTool(tool.name)}
                  className={`${isTablet ? 'w-10 h-10 text-sm' : 'w-12 h-12 text-lg'} rounded-lg flex items-center justify-center transition-all duration-300 ${currentTool === tool.name
                    ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/30'
                    : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                    }`}
                  title={tool.label}
                >
                  {tool.icon}
                </button>
              ))}
            </div>

            {/* Divider */}
            <div className="w-6 h-px bg-white/20"></div>

            {/* Colors */}
            <div className="flex flex-col items-center space-y-1">
              {colors.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setCurrentColor(color.value)}
                  className={`${isTablet ? 'w-5 h-5' : 'w-6 h-6'} rounded-full border-2 transition-all duration-300 ${currentColor === color.value
                    ? 'border-white shadow-lg scale-110'
                    : 'border-white/30 hover:border-white/60 hover:scale-105'
                    }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>

            {/* Divider */}
            <div className="w-6 h-px bg-white/20"></div>

            {/* Brush Size */}
            <div className="flex flex-col items-center space-y-2">
              <div className="text-white/70 text-xs">Size</div>
              <input
                type="range"
                min="1"
                max="20"
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className={`${isTablet ? 'w-10' : 'w-12'} h-2 bg-white/20 rounded-lg appearance-none cursor-pointer`}
                style={{
                  background: `linear-gradient(to right, #ec4899 0%, #ec4899 ${(brushSize / 20) * 100}%, rgba(255,255,255,0.2) ${(brushSize / 20) * 100}%, rgba(255,255,255,0.2) 100%)`
                }}
              />
              <div className="text-white/70 text-xs">{brushSize}</div>
            </div>
          </div>
        )}

        {/* Canvas Area - Responsive */}
        <div className={`flex-1 relative ${isMobile && showSolution ? 'hidden' : ''}`}>
          <canvas
            ref={canvasRef}
            className={`w-full h-full ${currentTool === 'eraser' ? 'cursor-eraser' : 'cursor-crosshair'
              }`}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            style={{ touchAction: 'none' }}
          />
          
          {/* Mobile Current Tool Indicator */}
          {isMobile && (
            <div className="absolute top-4 left-4 bg-white/10 backdrop-blur-sm rounded-lg p-2 flex items-center space-x-2">
              <span className="text-lg">{tools.find(t => t.name === currentTool)?.icon}</span>
              <div 
                className="w-4 h-4 rounded-full border border-white/30" 
                style={{ backgroundColor: currentColor }}
              ></div>
              <span className="text-white/70 text-xs">{brushSize}px</span>
            </div>
          )}
        </div>

        {/* Solution Sidebar - Responsive */}
        {solution && (
          <div className={`
            ${isMobile 
              ? `fixed inset-0 z-30 bg-black ${showSolution ? 'block' : 'hidden'}` 
              : `${isTablet ? 'w-80' : 'w-96'} bg-white/5 backdrop-blur-sm border-l border-white/10`
            } 
            overflow-y-auto
          `}>
            <div className={`${isMobile ? 'p-4 pt-16' : 'p-4'}`}>
              {/* Header */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <h2 className={`${isMobile ? 'text-xl' : 'text-lg'} font-bold text-white`}>AI Solution</h2>
                <button
                  onClick={() => {
                    if (isMobile) {
                      setShowSolution(false);
                    } else {
                      setSolution(null);
                    }
                  }}
                  className="text-white/70 hover:text-white transition-colors duration-300"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* HTML Content from Gemini - Fixed styling for visibility */}
              <div
                className={`prose ${isMobile ? 'prose-base' : 'prose-sm'} max-w-none bg-white rounded-lg p-4 shadow-lg`}
                style={{
                  color: '#111827 !important',
                  backgroundColor: '#ffffff !important',
                  borderRadius: '0.5rem',
                  padding: '1rem',
                  // Force all text elements to be dark and readable
                  '--tw-prose-body': '#111827',
                  '--tw-prose-headings': '#111827',
                  '--tw-prose-lead': '#374151',
                  '--tw-prose-links': '#2563eb',
                  '--tw-prose-bold': '#111827',
                  '--tw-prose-counters': '#6b7280',
                  '--tw-prose-bullets': '#d1d5db',
                  '--tw-prose-hr': '#e5e7eb',
                  '--tw-prose-quotes': '#111827',
                  '--tw-prose-quote-borders': '#e5e7eb',
                  '--tw-prose-captions': '#6b7280',
                  '--tw-prose-code': '#111827',
                  '--tw-prose-pre-code': '#e5e7eb',
                  '--tw-prose-pre-bg': '#1f2937',
                  '--tw-prose-th-borders': '#d1d5db',
                  '--tw-prose-td-borders': '#e5e7eb'
                }}
                dangerouslySetInnerHTML={{ 
                  __html: solution.solution
                    // Clean up any problematic inline styles that might cause visibility issues
                    .replace(/color:\s*white/gi, 'color: #111827')
                    .replace(/color:\s*#fff/gi, 'color: #111827')
                    .replace(/color:\s*#ffffff/gi, 'color: #111827')
                    .replace(/background-color:\s*black/gi, 'background-color: #f9fafb')
                    .replace(/background-color:\s*#000/gi, 'background-color: #f9fafb')
                    .replace(/background-color:\s*#000000/gi, 'background-color: #f9fafb')
                    // Ensure any dark backgrounds are lightened
                    .replace(/background:\s*black/gi, 'background: #f9fafb')
                    .replace(/background:\s*#000/gi, 'background: #f9fafb')
                }}
              />
              
              {/* Mobile Back Button - Remove X button */}
              {isMobile && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => setShowSolution(false)}
                    className="px-6 py-3 bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-lg hover:opacity-90 transition-all duration-300 font-medium flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    <span>Back to Canvas</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>



      {/* Error Modal */}
      {error && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-lg border border-red-500/30 rounded-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-red-300">Error</h2>
                <button
                  onClick={() => setError(null)}
                  className="text-white/70 hover:text-white transition-colors duration-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="mb-6">
                <p className="text-gray-300 bg-red-500/10 rounded-lg p-4">
                  {error}
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setError(null)}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-all duration-300 text-sm font-medium"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setError(null);
                    solveWithAI();
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-purple-400 to-purple-500 text-white rounded-lg hover:opacity-90 transition-all duration-300 text-sm font-medium"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartCanvas;