# 🎨 Smart Canvas AI - Intelligent Drawing & Problem Solver

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python](https://img.shields.io/badge/python-3.8+-blue.svg)](https://www.python.org/downloads/)
[![React](https://img.shields.io/badge/react-^19.1.1-61DAFB.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/fastapi-0.104.1-009688.svg)](https://fastapi.tiangolo.com/)

**Transform your handwritten problems into AI-powered solutions with real-time analysis and step-by-step explanations.**

## 🌐 Live Demo

**Try it now!** [https://smart-canvas-ai.netlify.app/](https://smart-canvas-ai.netlify.app/)

</div>

## 🚀 Overview

Smart Canvas AI is an innovative web-based application that combines interactive drawing capabilities with cutting-edge AI technology. It bridges the gap between traditional drawing tools and artificial intelligence to create an intelligent learning companion for students, educators, and professionals.

### ✨ Key Features

- 🎨 **Interactive Drawing Canvas** - Rich drawing tools with pen, eraser, and multiple color options
- 🤖 **AI-Powered Problem Solving** - Google Gemini integration for visual problem analysis
- 🔍 **Real-time Web Search** - Serper Dev integration for current information
- 🌐 **Internet Connected** - Cloud-based AI services for advanced capabilities
- 📱 **Responsive Design** - Works seamlessly across desktop, tablet, and mobile devices
- 🎯 **Step-by-Step Solutions** - Detailed explanations with professional formatting
- ⚡ **Real-time Processing** - Instant feedback and solution generation

## 🖼️ Sample Screenshots

Here are examples of Smart Canvas AI in action:

### Mathematics Problems
![Mathematics Equation](./images/maths_quation.PNG)
*Handwritten mathematical equations being analyzed by the AI system, showing step-by-step solutions and detailed explanations.*

### Circuit Analysis
![Circuit Diagram](./images/circuit.PNG)
*Circuit diagrams being interpreted by the AI, demonstrating the system's ability to analyze complex electrical schematics and provide detailed explanations.*

### Diode Analysis
![Diode Circuit](./images/diode.PNG)
*Electronic component analysis showcasing the AI's capability to understand and explain semiconductor behavior and circuit functionality.*

### Operational Amplifier Gain Calculation
![Opamp Gain](./images/Opamp_Gain.PNG)
*Advanced electronics problem solving with detailed calculations and explanations for operational amplifier gain analysis.*

### Logic Puzzles
![Logic Puzzles](./images/puzzles.PNG)
*Logic and reasoning problems being solved with clear explanations and step-by-step breakdowns.*

### Real-time Search Integration
![Real-time Search](./images/realtime_search.PNG)
*Demonstration of Serper API integration for real-time information retrieval and current data analysis.*

## 🌐 Internet Connectivity & Services

### Required Internet Connections

Smart Canvas AI leverages several online services that require active internet connectivity:

#### 🔑 **Google Gemini AI Service**
- **Purpose**: Visual problem analysis and solution generation
- **Function**: Analyzes handwritten problems and generates detailed solutions
- **API**: Google Gemini 2.5 Flash with advanced vision capabilities

#### 🔍 **Serper Developer API**
- **Purpose**: Real-time web search and current information retrieval
- **Function**: Provides up-to-date information for time-sensitive queries
- **Integration**: Seamless web search within the AI problem-solving workflow

#### 🌍 **Cloud Infrastructure**
- **Deployment**: Ready for cloud deployment (Render, AWS, Azure)
- **Scalability**: Designed for horizontal scaling with load balancing
- **Monitoring**: Health checks and service availability monitoring

## 🏗️ Architecture & Tech Stack

### Frontend Technologies
- **React.js 19.1.1** - Component-based architecture with modern hooks
- **HTML5 Canvas API** - Real-time drawing capabilities with touch support
- **Tailwind CSS** - Modern styling framework with responsive design
- **JavaScript ES6+** - Advanced programming features and asynchronous operations

### Backend Technologies
- **FastAPI (Python)** - High-performance web framework with automatic documentation
- **Google Gemini AI** - Advanced vision and problem-solving capabilities
- **LangGraph** - Agentic workflow orchestration for complex problem solving
- **Serper API** - Real-time web search integration
- **Pillow** - Image processing and manipulation
- **Pydantic** - Data validation and settings management

## 📋 Setup Instructions

### Prerequisites
- **Python 3.8+** - Backend runtime environment
- **Node.js 14+** - Frontend development server
- **Internet Connection** - Required for AI services and API calls
- **Google Gemini API Key** - For AI problem solving
- **Serper API Key** - For real-time web search

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   ```bash
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Set up environment variables:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` with your actual API keys:
     ```env
     GEMINI_API_KEY_1=your_first_gemini_api_key
     GEMINI_API_KEY_2=your_second_gemini_api_key
     GEMINI_API_KEY_3=your_third_gemini_api_key
     SERPER_API_KEY=your_serper_api_key
     ```

6. Run the Smart Canvas service:
   ```bash
   python smart_canvas.py
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## 🚀 Usage Guide

1. Ensure the backend server is running on `http://localhost:8000`
2. Open your browser and navigate to `http://localhost:3000`
3. Draw a mathematical problem, diagram, or any visual content on the canvas
4. Click the "Solve" button to send the image to the AI system
5. View the AI-generated solution with step-by-step explanations
6. The solution will appear in the sidebar with professionally formatted HTML output

## 🌐 API Endpoints

- **Health Check**: `http://localhost:8000/health` - Service status monitoring
- **Solve Problem**: `http://localhost:8000/solve-problem` (POST) - AI problem solving
- **API Documentation**: `http://localhost:8000/docs` - Interactive API documentation

## 🛡️ Security & Privacy

- **API Key Security**: Never commit API keys to version control
- **HTTPS Encryption**: Secure communication with AI services
- **Input Validation**: Sanitized image inputs and content filtering
- **Rate Limiting**: Protection against API abuse and quota management

## 🚀 Deployment

Smart Canvas AI is ready for production deployment with:

- **Containerization Support**: Docker configuration available
- **Cloud Platforms**: Optimized for Render, AWS, Azure, and Google Cloud
- **Auto-scaling**: Designed for horizontal scaling with multiple instances
- **Health Monitoring**: Built-in health checks and service availability

## 🤝 Contributing

We welcome contributions to Smart Canvas AI! Please read our contributing guidelines for details on our code of conduct and the process for submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, please contact the development team or open an issue in the repository.

---

<div align="center">

**Made with ❤️ for the learning community**

[Back to Top](#-smart-canvas-ai---intelligent-drawing--problem-solver)

</div>