# Frontend Architecture

This document details the architecture and design patterns of the client-side React application.

## Overview

The frontend is a React 18 + TypeScript application built with Vite, using Zustand for state management and Socket.io for real-time communication.

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│               React Application                 │
│                                                 │
│  ┌───────────────────────────────────────────┐ │
│  │              App.tsx                      │ │
│  │        (Router & Auth Guard)              │ │
│  └────────┬──────────────┬───────────────────┘ │
│           │              │                      │
│      ┌────▼───┐     ┌────▼───────┐             │
│      │ Login  │     │  Dashboard │             │
│      │  Page  │     │    Page    │             │
│      └────┬───┘     └────┬───────┘             │
│           │              │                      │
│  ┌────────▼──────────────▼───────────────────┐ │
│  │          Components Layer                 │ │
│  │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  │ │
│  │  │Login │  │Image │  │Stats │  │Queue │  │ │
│  │  │ Form │  │Viewer│  │Panel │  │Status│  │ │
│  │  └───┬──┘  └───┬──┘  └───┬──┘  └───┬──┘  │ │
│  └──────┼─────────┼─────────┼─────────┼──────┘ │
│         │         │         │         │         │
│  ┌──────▼─────────▼─────────▼─────────▼──────┐ │
│  │          Custom Hooks Layer              │ │
│  │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  │ │
│  │  │useAuth│ │useImg│ │useStats│ │useSock│ │ │
│  │  └───┬──┘  └───┬──┘  └───┬──┘  └───┬──┘  │ │
│  └──────┼─────────┼─────────┼─────────┼──────┘ │
│         │         │         │         │         │
│  ┌──────▼─────────▼─────────▼─────────▼──────┐ │
│  │       State Management (Zustand)          │ │
│  │  ┌──────┐  ┌──────┐  ┌──────┐             │ │
│  │  │ Auth │  │Image │  │Stats │             │ │
│  │  │Store │  │Store │  │Store │             │ │
│  │  └───┬──┘  └───┬──┘  └───┬──┘             │ │
│  └──────┼─────────┼─────────┼────────────────┘ │
│         │         │         │                   │
│  ┌──────▼─────────▼─────────▼────────────────┐ │
│  │           Services Layer                  │ │
│  │  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  │ │
│  │  │ API  │  │ Auth │  │Image │  │Socket│  │ │
│  │  │ (Axios)│ │Svc  │  │ Svc  │  │ Svc  │  │ │
│  │  └───┬──┘  └───┬──┘  └───┬──┘  └───┬──┘  │ │
│  └──────┼─────────┼─────────┼─────────┼──────┘ │
└─────────┼─────────┼─────────┼─────────┼────────┘
          │         │         │         │
      ┌───▼─────────▼─────────▼─────────▼──────┐
      │         Backend API                     │
      │    (REST + WebSocket)                   │
      └─────────────────────────────────────────┘
```

## Project Structure

```
client/src/
├── components/           # React components
│   ├── common/          # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Loading.tsx
│   │   └── ErrorMessage.tsx
│   ├── auth/            # Authentication components
│   │   └── LoginForm.tsx
│   ├── images/          # Image-related components
│   │   ├── ImageViewer.tsx
│   │   └── ImageActions.tsx
│   └── stats/           # Statistics components
│       ├── StatsPanel.tsx
│       └── QueueStatus.tsx
├── pages/               # Page components
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   └── NotFoundPage.tsx
├── hooks/               # Custom React hooks
│   ├── useAuth.ts
│   ├── useImages.ts
│   ├── useSocket.ts
│   └── useStats.ts
├── stores/              # Zustand state stores
│   ├── authStore.ts
│   ├── imageStore.ts
│   └── statsStore.ts
├── services/            # API and business logic
│   ├── api.ts
│   ├── authService.ts
│   ├── imageService.ts
│   └── socketService.ts
├── utils/               # Utility functions
│   └── formatters.ts
├── App.tsx              # Main app component
└── main.tsx             # Entry point
```

## Core Components

### 1. Application Entry

#### main.tsx

Application entry point that renders the React app.

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

#### App.tsx

Main application component with routing and authentication.

**Features**:
- React Router for navigation
- Authentication guard for protected routes
- WebSocket initialization
- Global error boundary

**Structure**:
```typescript
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### 2. Pages

#### LoginPage

User authentication page.

**Features**:
- Login form with validation
- Error message display
- Redirect to dashboard on success

**Components Used**:
- `LoginForm`
- `Card`
- `ErrorMessage`

#### DashboardPage

Main application interface after login.

**Layout**:
```
┌─────────────────────────────────────┐
│           Header (User Info)        │
├──────────────┬──────────────────────┤
│              │                      │
│  Queue       │   Image Viewer       │
│  Status      │                      │
│              │   (Current Image)    │
│              │                      │
│              ├──────────────────────┤
│              │   Image Actions      │
│              │  [Match] [Skip] etc. │
├──────────────┴──────────────────────┤
│         Statistics Panel            │
└─────────────────────────────────────┘
```

**Components Used**:
- `QueueStatus`
- `ImageViewer`
- `ImageActions`
- `StatsPanel`

**Responsibilities**:
- Display current image
- Handle user actions
- Show real-time statistics
- Update on WebSocket events

#### NotFoundPage

404 error page for invalid routes.

### 3. Component Library

#### Common Components

**Button**
- Reusable button with variants (primary, secondary, danger)
- Loading state
- Disabled state
- TypeScript props interface

**Card**
- Container component with consistent styling
- Optional header and footer
- Padding and shadow

**Loading**
- Spinner component
- Optional loading text
- Centered layout

**ErrorMessage**
- Error display component
- Dismissible
- Auto-hide option

#### Authentication Components

**LoginForm**

Form component for user login.

**Features**:
- Username/password inputs
- Form validation
- Submit handler
- Loading state
- Error display

**State Management**:
```typescript
const { login, isLoading, error } = useAuth();

const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();
  await login(username, password);
};
```

#### Image Components

**ImageViewer**

Displays current image being processed.

**Features**:
- Image display with responsive sizing
- Filename and metadata display
- Countdown timer for timeout
- Loading state
- Error handling

**Props**:
```typescript
interface ImageViewerProps {
  image: FaceImage | null;
  timeRemaining: number;
}
```

**ImageActions**

Action buttons for image processing.

**Features**:
- Match button (opens person name input)
- Not Match button
- Skip button
- Disabled state when no image
- Loading states

**Actions**:
```typescript
const { submitResult, skipImage, isProcessing } = useImages();

const handleMatch = (personName: string) => {
  submitResult(currentImage.id, 'matched', personName);
};

const handleNotMatch = () => {
  submitResult(currentImage.id, 'not_matched');
};

const handleSkip = () => {
  skipImage(currentImage.id);
};
```

#### Statistics Components

**StatsPanel**

Displays user and system statistics.

**Features**:
- User stats (processed count, accuracy)
- System stats (queue status, total processed)
- Real-time updates via WebSocket
- Loading state

**QueueStatus**

Displays current queue status.

**Features**:
- Waiting images count
- Processing images count
- Completed images count
- Active users list
- Real-time updates

## State Management

### Zustand Stores

Zustand provides simple, hook-based state management.

#### authStore

Manages authentication state.

**State**:
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
```

**Actions**:
```typescript
interface AuthActions {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}
```

**Persistence**:
- Token stored in localStorage
- Auto-restore on page reload
- Clear on logout

#### imageStore

Manages image processing state.

**State**:
```typescript
interface ImageState {
  currentImage: FaceImage | null;
  queueStatus: QueueStatus | null;
  isLoading: boolean;
  isProcessing: boolean;
  error: string | null;
  timeRemaining: number;
}
```

**Actions**:
```typescript
interface ImageActions {
  setCurrentImage: (image: FaceImage | null) => void;
  setQueueStatus: (status: QueueStatus) => void;
  getNextImage: () => Promise<void>;
  submitResult: (imageId: string, result: string, personName?: string) => Promise<void>;
  skipImage: (imageId: string) => Promise<void>;
  startTimer: () => void;
  stopTimer: () => void;
}
```

**Timer Logic**:
- Countdown timer based on assignedAt timestamp
- Auto-stops when image processed
- Updates every second

#### statsStore

Manages statistics state.

**State**:
```typescript
interface StatsState {
  userStats: UserStats | null;
  systemStats: SystemStats | null;
  isLoading: boolean;
  error: string | null;
}
```

**Actions**:
```typescript
interface StatsActions {
  fetchUserStats: (userId: string) => Promise<void>;
  fetchSystemStats: () => Promise<void>;
  updateStats: (stats: Partial<StatsState>) => void;
}
```

## Custom Hooks

### useAuth

Authentication hook wrapping authStore.

**API**:
```typescript
const {
  user,
  isAuthenticated,
  isLoading,
  error,
  login,
  logout,
  clearError
} = useAuth();
```

**Features**:
- Simplified auth state access
- Type-safe API
- Auto-cleanup on unmount

### useImages

Image operations hook wrapping imageStore.

**API**:
```typescript
const {
  currentImage,
  queueStatus,
  timeRemaining,
  isLoading,
  isProcessing,
  error,
  getNextImage,
  submitResult,
  skipImage
} = useImages();
```

**Features**:
- Manages timer automatically
- Handles API calls
- Updates state on success/error

### useSocket

WebSocket connection and event handling.

**API**:
```typescript
const {
  isConnected,
  connectionError,
  connect,
  disconnect
} = useSocket();
```

**Event Listeners**:
```typescript
useSocket({
  onImageAssigned: (event) => {
    imageStore.setCurrentImage(event.image);
  },
  onQueueUpdated: (event) => {
    imageStore.setQueueStatus(event.queueStatus);
  },
  onStatsUpdated: () => {
    statsStore.fetchSystemStats();
  }
});
```

**Features**:
- Auto-connect on mount
- Auto-disconnect on unmount
- Reconnection handling
- Event listener management

### useStats

Statistics hook wrapping statsStore.

**API**:
```typescript
const {
  userStats,
  systemStats,
  isLoading,
  error,
  refreshStats
} = useStats(userId);
```

**Features**:
- Auto-fetch on mount
- Refresh on demand
- Error handling

## Services Layer

### api.ts

Axios instance with interceptors.

**Configuration**:
```typescript
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
});
```

**Request Interceptor**:
- Attach JWT token to all requests
- Set common headers

**Response Interceptor**:
- Handle 401 (auto-logout)
- Handle network errors
- Transform error responses

### authService.ts

Authentication API calls.

**Methods**:
```typescript
export const authService = {
  login: (username: string, password: string) => Promise<LoginResponse>,
  logout: () => Promise<void>,
  getCurrentUser: () => Promise<User>
};
```

### imageService.ts

Image operation API calls.

**Methods**:
```typescript
export const imageService = {
  getNextImage: () => Promise<NextImageResponse>,
  submitResult: (imageId: string, data: SubmitResultRequest) => Promise<ImageActionResponse>,
  skipImage: (imageId: string) => Promise<ImageActionResponse>,
  getImageById: (imageId: string) => Promise<FaceImage>
};
```

### socketService.ts

WebSocket connection management.

**API**:
```typescript
export const socketService = {
  connect: (token: string) => Socket,
  disconnect: () => void,
  on: (event: string, handler: Function) => void,
  off: (event: string, handler?: Function) => void,
  emit: (event: string, data: any) => void
};
```

**Features**:
- Singleton pattern
- Auto-reconnection
- Event listener management
- Authentication with JWT

## Styling

### Tailwind CSS

Utility-first CSS framework for styling.

**Configuration**:
- Custom color palette
- Responsive breakpoints
- Custom components
- Dark mode support (optional)

**Example Usage**:
```tsx
<button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
  Submit
</button>
```

## Data Flow

### User Action Flow

```
User Click → Component Handler → Hook Function → Service Call
                                                       ↓
        ← Store Update ← Response ← API Call ← Service
```

### WebSocket Update Flow

```
Server Event → Socket Handler → Store Update → Component Re-render
```

## Error Handling

### Component-Level Errors

**Error Boundaries**:
- Catch render errors
- Display fallback UI
- Log errors for debugging

**Try-Catch in Handlers**:
```typescript
const handleSubmit = async () => {
  try {
    await imageService.submitResult(imageId, data);
  } catch (error) {
    setError(error.message);
  }
};
```

### Service-Level Errors

**API Error Handling**:
- Parse error responses
- Extract error messages
- Map to user-friendly messages

### Store-Level Errors

**Error State**:
- Store error in state
- Display in UI
- Provide retry mechanism
- Auto-clear on success

## Performance Optimization

### React Optimizations

1. **Memoization**: Use `React.memo` for expensive components
2. **useCallback**: Memoize callbacks
3. **useMemo**: Memoize computed values
4. **Code Splitting**: Lazy load routes

### State Updates

1. **Batch Updates**: React automatically batches state updates
2. **Optimistic Updates**: Update UI before API response
3. **Debouncing**: Debounce frequent operations

### WebSocket Optimization

1. **Event Throttling**: Limit event processing rate
2. **Selective Updates**: Only update affected components
3. **Connection Pooling**: Reuse connections

## Testing Strategy

### Unit Tests

- Component rendering
- Hook behavior
- Utility functions
- Store actions

### Integration Tests

- Component interactions
- API calls with mock server
- Store updates

### E2E Tests

- Complete user workflows
- Authentication flows
- Image processing flows
- Multi-user scenarios

See [Testing Guide](../development/testing.md) for details.

## Build and Deployment

### Development Build

```bash
npm run dev
# Starts Vite dev server with HMR
```

### Production Build

```bash
npm run build
# Creates optimized production bundle in dist/
```

### Build Optimization

- Tree shaking
- Code splitting
- Minification
- Asset optimization

## Related Documentation

- [Architecture Overview](./overview.md) - System architecture
- [Backend Architecture](./backend.md) - Server architecture
- [Data Flow](./data-flow.md) - Request/response flows
- [API Documentation](../api/README.md) - API reference
