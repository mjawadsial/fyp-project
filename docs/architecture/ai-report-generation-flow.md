# AI Report Generation Flow

## Complete AI Report Generation Pipeline

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant UsageService
    participant PriceService
    participant Cloudinary
    participant OpenRouter
    participant Database
    
    User->>Frontend: Request AI Report
    Frontend->>Backend: POST /api/listings/:id/generate-report
    Backend->>UsageService: Check usage limits
    UsageService->>Database: Query user subscription
    alt Usage Limit Exceeded
        Database-->>UsageService: Subscription details
        UsageService-->>Backend: Limit exceeded
        Backend-->>Frontend: 403 Forbidden<br/>Usage limit exceeded
        Frontend-->>User: Show upgrade message
    else Can Generate
        Database-->>UsageService: Usage OK
        UsageService-->>Backend: Can generate
        Backend->>Database: Get listing with images
        Database-->>Backend: Listing data
        
        Backend->>Backend: Prepare car data<br/>{brand, model, year, etc.}
        
        par Image Processing
            Backend->>Cloudinary: Upload base64 images<br/>(if needed)
            Cloudinary-->>Backend: Image URLs
        and Price Data
            Backend->>PriceService: Scrape market prices
            PriceService->>PriceService: Query Google CSE
            PriceService->>PriceService: Scrape PakWheels/OLX
            PriceService->>PriceService: Calculate statistics
            PriceService-->>Backend: Price data<br/>{basePrice, range, confidence}
        end
        
        Backend->>Backend: Build AI prompt<br/>+ vehicle data<br/>+ price data<br/>+ OBD analysis
        
        Backend->>OpenRouter: POST /chat/completions<br/>Model: gemini-2.5-flash<br/>Images: [URLs]<br/>Prompt: [comprehensive]
        
        OpenRouter->>OpenRouter: Analyze images<br/>GPT-4o/Gemini Vision
        
        OpenRouter-->>Backend: JSON response<br/>{condition, scores, priceAssessment, etc.}
        
        Backend->>Backend: Extract JSON from response
        Backend->>Backend: Sanitize report data
        Backend->>Backend: Calculate price penalties
        Backend->>Backend: Combine all data
        
        Backend->>Database: Save AI Report
        Database-->>Backend: Report saved
        
        Backend->>UsageService: Increment usage counter
        UsageService->>Database: Update user.aiReportUsage
        
        Backend->>Database: Update listing<br/>{hasAIReport: true, aiReportId}
        
        Backend-->>Frontend: AI Report data
        Frontend->>Frontend: Display report
        Frontend-->>User: Show comprehensive report
    end
```

## Price Penalty Calculation Flow

```mermaid
graph TB
    A[Base Market Price] --> B{Check Mileage}
    B -->|Excess Mileage| C[Calculate Mileage Penalty<br/>10 PKR per excess km]
    B -->|Normal Mileage| D[No Mileage Penalty]
    
    C --> E{Check Images}
    D --> E
    
    E -->|Missing Images| F[Calculate Image Penalty<br/>2% per missing image<br/>Max 10%]
    E -->|All Images Present| G[No Image Penalty]
    
    F --> H{Check OBD Data}
    G --> H
    
    H -->|No OBD Data| I[Add 5% OBD Penalty]
    H -->|OBD Data Present| J{Check OBD Issues}
    
    I --> K{Check Condition Score}
    J -->|Has Issues| L[Add OBD Issues Penalty<br/>1% per issue<br/>Max 5%]
    J -->|No Issues| K
    
    L --> K
    
    K -->|Score < 10| M[Calculate Damage Penalty<br/>10 - score * 2%<br/>Max 18%]
    K -->|Score = 10| N[No Damage Penalty]
    
    M --> O[Sum All Penalties<br/>Cap at 60%]
    N --> O
    
    O --> P[Final Suggested Price<br/>= Base Price - Total Penalties]
    
    style A fill:#e3f2fd
    style P fill:#c8e6c9
    style C fill:#fff3e0
    style F fill:#fff3e0
    style I fill:#fff3e0
    style L fill:#fff3e0
    style M fill:#fff3e0
```

## Report Data Structure

```mermaid
graph LR
    A[AI Report] --> B[Vehicle Info]
    A --> C[Condition Assessment]
    A --> D[Price Assessment]
    A --> E[OBD Analysis]
    A --> F[Image Analysis]
    A --> G[Price Breakdown]
    
    B --> B1[Brand, Model, Year]
    B --> B2[Color, Confidence]
    
    C --> C1[Exterior Condition<br/>Excellent/Good/Fair/Poor]
    C --> C2[Interior Condition]
    C --> C3[Condition Scores<br/>1-10 scale]
    C --> C4[Damage Details]
    
    D --> D1[Market Price]
    D --> D2[Suggested Range]
    D --> D3[Confidence Score]
    
    E --> E1[Has Data Boolean]
    E --> E2[Issues Array]
    E --> E3[Recommendations]
    
    F --> F1[Individual Image Analysis]
    F --> F2[Image Consistency Check]
    F --> F3[Image Integrity Check]
    F --> F4[Odometer Analysis]
    
    G --> G1[Base Market Price]
    G --> G2[Penalties Breakdown]
    G --> G3[Final Suggested Price]
    
    style A fill:#e1f5ff
    style B fill:#f3e5f5
    style C fill:#fff3e0
    style D fill:#e8f5e9
    style E fill:#fce4ec
    style F fill:#e0f2f1
    style G fill:#fff9c4
```

