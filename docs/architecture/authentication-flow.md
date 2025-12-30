# Authentication Flow

## User Login Sequence

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant AuthContext
    participant Backend
    participant Database
    participant JWT
    
    User->>Frontend: Enter credentials
    Frontend->>Backend: POST /api/auth/login<br/>{email, password}
    Backend->>Database: Find user by email<br/>.select('+password')
    Database-->>Backend: User document
    Backend->>Backend: Compare password<br/>bcrypt.compare()
    alt Password Valid
        Backend->>JWT: Generate token<br/>jwt.sign({id}, secret)
        JWT-->>Backend: JWT token
        Backend-->>Frontend: {user, token}
        Frontend->>AuthContext: login(user, token)
        AuthContext->>LocalStorage: Store token
        AuthContext->>Frontend: Update state
        Frontend-->>User: Redirect to dashboard
    else Password Invalid
        Backend-->>Frontend: 401 Unauthorized
        Frontend-->>User: Show error message
    end
```

## Token Verification Flow

```mermaid
sequenceDiagram
    participant Frontend
    participant AxiosInterceptor
    participant Backend
    participant AuthMiddleware
    participant Database
    
    Frontend->>AxiosInterceptor: API Request
    AxiosInterceptor->>AxiosInterceptor: Get token from localStorage
    AxiosInterceptor->>Backend: Add Authorization header<br/>Bearer {token}
    Backend->>AuthMiddleware: Extract token from header
    AuthMiddleware->>AuthMiddleware: jwt.verify(token, secret)
    alt Token Valid
        AuthMiddleware->>Database: Find user by ID
        Database-->>AuthMiddleware: User document
        AuthMiddleware->>Backend: Attach user to req.user
        Backend->>Backend: Process request
        Backend-->>Frontend: Response
    else Token Invalid/Expired
        AuthMiddleware-->>Frontend: 401 Unauthorized
        Frontend->>LocalStorage: Remove token
        Frontend->>Frontend: Redirect to login
    end
```

## Protected Route Flow

```mermaid
graph LR
    A[User Navigation] --> B{Token Exists?}
    B -->|No| C[Redirect to Login]
    B -->|Yes| D[AuthContext]
    D --> E{User Loaded?}
    E -->|No| F[Fetch User from API]
    F --> G{Valid Token?}
    G -->|No| C
    G -->|Yes| H[Set User State]
    E -->|Yes| I{isAuthenticated?}
    H --> I
    I -->|Yes| J[Render Protected Component]
    I -->|No| C
```

## Session Management

1. **Token Storage**: JWT stored in localStorage
2. **Token Expiration**: Tokens expire after 7 days (configurable)
3. **Auto-Refresh**: On app load, validates token and fetches user
4. **Auto-Logout**: On 401 response, clears token and redirects

