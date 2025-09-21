# Learnify AI

## Overview

Learnify AI is an interactive educational platform that combines traditional lessons with modern technology to create engaging learning experiences. The platform offers multi-modal learning through text-based lessons, interactive 2D physics games, audio narration with text-to-speech, visual diagrams, and adaptive quizzes. It focuses on making complex topics accessible through simple explanations and hands-on activities.

The application covers various subjects including physics (Newton's laws), biology (photosynthesis), and mathematics (fractions), with a modular content system that allows for easy expansion of topics and subjects.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Vanilla JavaScript SPA**: Single-page application using plain JavaScript with class-based architecture
- **Component Organization**: Modular classes for different features (LearnifyApp, PhysicsGame, QuizSystem)
- **Section-Based Navigation**: Tab-style navigation between lessons, games, quizzes, and progress tracking
- **Responsive Design**: CSS Grid and Flexbox layouts with mobile-first approach

### Content Management
- **Static Data Structure**: Educational content stored in JavaScript objects with structured lesson data
- **Modular Lesson Format**: Each lesson contains title, objectives, explanations, examples, and visual aids
- **Progressive Disclosure**: Topic selector → lesson content → interactive activities workflow

### Interactive Features
- **Text-to-Speech Integration**: Web Speech API for audio narration of lessons
- **2D Physics Games**: Canvas-based interactive games with real-time physics simulation
- **Quiz System**: Multiple-choice quizzes with immediate feedback and scoring
- **Visual Diagrams**: Programmatically generated educational diagrams

### Game Engine
- **Canvas-Based Rendering**: HTML5 Canvas with 2D context for physics simulations
- **Event-Driven Interactions**: Mouse and touch event handling for object manipulation
- **Physics Simulation**: Basic physics engine for demonstrating scientific concepts

### State Management
- **Local Storage**: Browser storage for progress tracking and user preferences
- **Session State**: In-memory state management for current lesson/game/quiz progress
- **Event-Driven Updates**: DOM manipulation through event listeners and callbacks

### User Interface Design
- **Glassmorphism Styling**: Modern UI with backdrop filters and transparent elements
- **Gradient Backgrounds**: CSS gradients for visual appeal
- **Card-Based Layout**: Topic cards and content cards for organized information display
- **Accessible Controls**: Keyboard navigation and screen reader compatibility

## External Dependencies

### Browser APIs
- **Web Speech API**: Text-to-speech functionality for lesson narration
- **Canvas API**: 2D graphics rendering for games and diagrams
- **Local Storage API**: Client-side data persistence
- **Touch Events API**: Mobile device interaction support

### Potential Integrations
- **Gemini AI API**: For dynamic content generation and adaptive learning (mentioned in assets)
- **External TTS Services**: Enhanced voice synthesis options
- **Image Generation APIs**: Dynamic diagram creation
- **Authentication Services**: User management and progress tracking
- **Analytics Services**: Learning progress and engagement metrics

### Development Tools
- **Replit Environment**: Cloud-based development and deployment platform
- **Modern Browser Support**: ES6+ JavaScript features and modern web APIs

### Future Scalability Considerations
- **Database Integration**: PostgreSQL for user data and content management
- **Backend API**: Node.js/Express server for content delivery and user management
- **Redis Caching**: Session management and performance optimization
- **CDN Integration**: Asset delivery and global performance