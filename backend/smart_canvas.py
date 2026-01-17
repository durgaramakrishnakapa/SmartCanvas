from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
import os
from PIL import Image
import io
import json
import uvicorn
import re
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="Smart Canvas API")

# Configure CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # React development server
        "http://127.0.0.1:3000",  # Alternative localhost
        "http://localhost:3001",  # Alternative React port
        "*"  # Allow all for development (remove in production)
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


# Configure Gemini API with multiple keys for load balancing
import random

GEMINI_API_KEYS = [
    os.getenv("GEMINI_API_KEY_1"),
    os.getenv("GEMINI_API_KEY_2"), 
    os.getenv("GEMINI_API_KEY_3")
]

# Filter out None values and ensure we have at least one key
GEMINI_API_KEYS = [key for key in GEMINI_API_KEYS if key]

if not GEMINI_API_KEYS:
    raise ValueError("Please set at least one GEMINI_API_KEY in your .env file")

def get_random_gemini_model():
    """Get a Gemini model with a random API key for load balancing"""
    api_key = random.choice(GEMINI_API_KEYS)
    key_index = GEMINI_API_KEYS.index(api_key) + 1
    print(f"🔑 Using Gemini API Key #{key_index}")
    genai.configure(api_key=api_key)
    return genai.GenerativeModel('gemini-2.5-flash')

# Initialize with first key (will be randomized on each use)
genai.configure(api_key=GEMINI_API_KEYS[0])
model = genai.GenerativeModel('gemini-2.5-flash')

@app.get("/")
async def root():
    return {"message": "Smart Canvas API is running!"}

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Smart Canvas API"}

@app.post("/test")
async def test_endpoint():
    print("🧪 Test endpoint called!")
    return {"message": "Test successful!", "timestamp": "now"}

import base64
import time
from typing import Optional

class ImageRequest(BaseModel):
    image: str  # Base64 encoded image

# Rate limiting helper
async def call_gemini_with_retry(model, prompt_and_image, max_retries=3):
    """Call Gemini API with retry logic for quota limits"""
    for attempt in range(max_retries):
        try:
            response = model.generate_content(prompt_and_image)
            return response.text.strip()
        except Exception as e:
            error_str = str(e).lower()
            if "quota" in error_str or "rate limit" in error_str:
                if attempt < max_retries - 1:
                    # Extract retry delay from error message if available
                    wait_time = 15  # Default wait time
                    if "retry in" in error_str:
                        try:
                            # Try to extract the wait time from error message
                            import re
                            match = re.search(r'retry in (\d+(?:\.\d+)?)', error_str)
                            if match:
                                wait_time = float(match.group(1)) + 2  # Add 2 seconds buffer
                        except:
                            pass
                    
                    print(f"⏳ Quota limit hit, waiting {wait_time} seconds before retry {attempt + 1}/{max_retries}")
                    time.sleep(wait_time)
                    continue
                else:
                    raise Exception("API quota exceeded. Please try again later or upgrade your plan.")
            else:
                raise e
    
    raise Exception("Failed to get response after all retries")

@app.post("/solve-problem")
async def solve_problem(request: ImageRequest):
    try:
        print("📥 Received solve request")
        
        # Decode base64 image
        print("🖼️ Decoding base64 image...")
        image_data = base64.b64decode(request.image.split(',')[1])  # Remove data:image/png;base64, prefix
        image = Image.open(io.BytesIO(image_data))
        print(f"✅ Image decoded successfully: {image.size} pixels, mode: {image.mode}")
        
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
            print("🔄 Converted image to RGB")
        
        # Create prompt for Gemini
        prompt = """
        Solve the problem in this image with clear explanations and proper formatting.
        
        RESPONSE GUIDELINES:
        - Don't describe what you see in the image (avoid "The image shows...")
        - Focus on solving the problem with clear explanations
        - Show your work and reasoning process
        - Use structured format with proper sections

        RESPONSE STRUCTURE:
        - For SIMPLE questions: Brief explanation + direct answer
        - For COMPLEX problems: Step-by-step solution with clear reasoning
        - Show the solution process clearly

        Examples:
        - Simple: "What's 2+2?" → Brief explanation: "Adding 2 + 2 = 4"
        - Complex: Math equation → Show each step with reasoning
        
        Format as clean HTML with professional styling:
        - Main heading for the problem type
        - Clear sections for step-by-step solutions  
        - Highlighted final answer
        - Use DARK text colors (#111827, #374151, #1f2937) for all text
        - Use LIGHT backgrounds (#ffffff, #f9fafb, #f3f4f6) for containers
        - Professional spacing and typography
        - Use colors like blue (#2563eb), green (#059669), red (#dc2626) for highlights
        - Use inline CSS for all styling
        
        Create a beautiful, well-structured solution with proper explanations.
        """
        
        # Get response from Gemini with retry logic and random API key
        print("🤖 Sending request to Gemini AI...")
        model = get_random_gemini_model()  # Use random API key for load balancing
        response_text = await call_gemini_with_retry(model, [prompt, image])
        print(f"✅ Received response from Gemini: {len(response_text)} characters")
        
        # Extract information using regex
        def extract_problem_type(text):
            # Look for problem type indicators
            type_patterns = [
                r'(?i)(algebra|arithmetic|geometry|calculus|trigonometry|statistics)',
                r'(?i)(math|mathematical|equation|formula)',
                r'(?i)(addition|subtraction|multiplication|division)',
                r'(?i)(linear|quadratic|polynomial)'
            ]
            for pattern in type_patterns:
                match = re.search(pattern, text)
                if match:
                    return match.group(1).lower()
            return "math problem"
        
        def extract_steps(text):
            # Extract numbered steps or bullet points
            step_patterns = [
                r'(?i)step\s*\d+[:\.]?\s*([^\n]+)',
                r'(?i)\d+[:\.\)]\s*([^\n]+)',
                r'(?i)•\s*([^\n]+)',
                r'(?i)-\s*([^\n]+)'
            ]
            
            steps = []
            for pattern in step_patterns:
                matches = re.findall(pattern, text)
                if matches:
                    steps.extend(matches)
                    break
            
            # If no structured steps found, split by sentences
            if not steps:
                sentences = re.split(r'[.!?]+', text)
                steps = [s.strip() for s in sentences if len(s.strip()) > 10][:5]
            
            return steps[:5]  # Limit to 5 steps
        
        def extract_final_answer(text):
            # Look for final answer patterns
            answer_patterns = [
                r'(?i)(?:final\s*answer|answer|result|solution)[:\s]*([^\n\.]+)',
                r'(?i)(?:therefore|thus|so)[,\s]*([^\n\.]+)',
                r'(?i)(?:equals?|=)\s*([^\n\.]+)',
                r'(?i)(?:x\s*=|y\s*=|z\s*=)\s*([^\n\.]+)'
            ]
            
            for pattern in answer_patterns:
                match = re.search(pattern, text)
                if match:
                    return match.group(1).strip()
            
            # If no specific answer found, take the last meaningful sentence
            sentences = re.split(r'[.!?]+', text)
            for sentence in reversed(sentences):
                if len(sentence.strip()) > 5:
                    return sentence.strip()
            
            return "See solution above"
        
        # Return HTML response directly
        print("✅ Successfully processed request")
        return {
            "success": True,
            "solution": response_text
        }
    
    except Exception as e:
        error_message = str(e)
        print(f"❌ Error processing request: {error_message}")
        
        # Provide user-friendly error messages
        if "quota" in error_message.lower() or "rate limit" in error_message.lower():
            user_error = "🚫 API quota exceeded. Please wait a moment and try again, or consider upgrading your API plan for higher limits."
        elif "api key" in error_message.lower():
            user_error = "🔑 API key issue. Please check your Gemini API key configuration."
        else:
            user_error = f"❌ {error_message}"
        
        return {
            "success": False,
            "error": user_error,
            "problem_type": "Error",
            "problem_description": "",
            "solution": "",
            "step_by_step": [],
            "final_answer": "",
            "confidence": "low"
        }

if __name__ == "__main__":
    print("🚀 Starting Smart Canvas Server...")
    print("📡 Server will be available at: http://localhost:8000")
    print("🔧 Health Check: http://localhost:8000/health")
    print("📚 API Docs: http://localhost:8000/docs")
    print("\nPress Ctrl+C to stop the server")
    print("=" * 50)
    
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", 8000)))

