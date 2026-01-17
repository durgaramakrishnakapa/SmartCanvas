// API service for Smart Canvas - Updated for production deployment
// Always use deployed backend for now (you can switch back to localhost:8000 for local development)
const API_BASE_URL = 'https://smart-canvas-backend.onrender.com';

export const smartCanvasAPI = {
  // Solve problem from base64 image
  solveProblem: async (base64Image) => {
    console.log('🚀 Sending request to backend...');
    console.log('📡 API URL:', `${API_BASE_URL}/solve-problem`);
    console.log('📏 Image data length:', base64Image.length);

    const response = await fetch(`${API_BASE_URL}/solve-problem`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: base64Image
      }),
    });

    console.log('📡 Response status:', response.status);
    const result = await response.json();
    console.log('📦 Response data:', result);

    return result;
  },

  // Health check
  checkHealth: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const result = await response.json();
      return result.status === 'healthy';
    } catch (error) {
      console.log('❌ Health check failed:', error);
      return false;
    }
  }
};

// Simple error handler
export const handleAPIError = (error) => {
  return error.message || 'Something went wrong. Please try again.';
};

export default smartCanvasAPI;