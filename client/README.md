# Face Recognition QA System - Frontend Client

React + TypeScript frontend application for the Face Recognition QA System.

## Technology Stack

- **React 18+** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Zustand** - State management
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Socket.io Client** - Real-time communication

## Project Structure

```
client/
├── src/
│   ├── components/       # React components
│   │   ├── common/       # Reusable UI components
│   │   ├── auth/         # Authentication components
│   │   ├── images/       # Image processing components
│   │   └── stats/        # Statistics components
│   ├── pages/            # Page components
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API and Socket services
│   ├── stores/           # Zustand state stores
│   ├── utils/            # Utility functions
│   ├── App.tsx           # Main app component
│   └── main.tsx          # Application entry point
├── public/
│   └── images/           # Static image assets
└── README.md
```

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Application will be available at `http://localhost:5173`

### Build

```bash
npm run build
npm run preview
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - TypeScript type checking

## Features

- JWT authentication
- Real-time image processing queue
- WebSocket updates
- User statistics
- Queue management

## Code Quality

- TypeScript strict mode
- ESLint with React rules
- English-only code enforcement
