# System Architecture Overview

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        ReactApp[React Application<br/>Vite + React Router]
    end
    
    subgraph "Frontend Services"
        AuthContext[AuthContext<br/>State Management]
        APIServices[API Services<br/>Axios Instances]
    end
    
    subgraph "Backend API"
        ExpressServer[Express.js Server<br/>Port 5000]
        Routes[Route Handlers]
        Controllers[Controllers<br/>Business Logic]
        Middleware[Middleware<br/>Auth, Validation, Upload]
    end
    
    subgraph "Data Layer"
        MongoDB[(MongoDB<br/>Database)]
        Mongoose[Mongoose ODM]
    end
    
    subgraph "External Services"
        Cloudinary[Cloudinary<br/>Image Storage]
        OpenRouter[OpenRouter API<br/>AI Models]
        GoogleCSE[Google Custom Search<br/>Price Scraping]
        Email[Nodemailer<br/>Email Service]
    end
    
    Browser --> ReactApp
    ReactApp --> AuthContext
    ReactApp --> APIServices
    APIServices --> ExpressServer
    ExpressServer --> Middleware
    Middleware --> Routes
    Routes --> Controllers
    Controllers --> Mongoose
    Mongoose --> MongoDB
    Controllers --> Cloudinary
    Controllers --> OpenRouter
    Controllers --> GoogleCSE
    Controllers --> Email
    
    style Browser fill:#e1f5ff
    style ReactApp fill:#e1f5ff
    style ExpressServer fill:#fff4e1
    style MongoDB fill:#e8f5e9
    style Cloudinary fill:#f3e5f5
    style OpenRouter fill:#f3e5f5
    style GoogleCSE fill:#f3e5f5
```

## Component Breakdown

### Frontend Components
- **React Application**: Single Page Application with client-side routing
- **Context API**: Global state management for authentication
- **Service Layer**: Abstraction layer for API calls
- **Components**: Reusable UI components

### Backend Components
- **Express Server**: HTTP server with middleware pipeline
- **Route Handlers**: URL routing and HTTP method handling
- **Controllers**: Business logic and request processing
- **Models**: Database schema definitions
- **Middleware**: Request preprocessing (auth, validation, file upload)
- **Services**: External integrations and complex business logic

### External Services
- **Cloudinary**: Image hosting and optimization
- **OpenRouter**: AI model access (GPT-4o, Gemini)
- **Google CSE**: Web search for price data
- **Nodemailer**: Email delivery service

