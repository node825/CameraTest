# Face Recognition QA Test System

A full-stack web application designed as a testing ground for Senior QA Team Lead assessment. The system simulates a queue-based image processing workflow where multiple users concurrently identify people in images.

## Overview

This system demonstrates real-time collaboration with:
- **Queue-based workflow**: Images are processed one at a time per user
- **Timeout management**: Automatic return to queue if not processed within 60 seconds
- **Real-time updates**: WebSocket notifications for all state changes
- **Multi-user support**: Concurrent processing by multiple users
- **Statistics tracking**: Real-time performance metrics

## Technology Stack

### Backend
- Node.js 18+ with TypeScript (strict mode)
- Express.js + Socket.io for real-time communication
- Winston/Pino for logging, Zod for validation
- Swagger/OpenAPI for API documentation

### Frontend
- React 18+ with TypeScript
- Vite build tool
- Zustand state management
- Axios for HTTP, socket.io-client for WebSocket

### DevOps
- npm workspaces (monorepo)
- Docker & Docker Compose

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Docker & Docker Compose (optional)

### Installation

```bash
# Install all dependencies
npm run install:all

# Start development servers
npm run dev
```

### Access Points

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **API Documentation**: http://localhost:3000/api/docs
- **WebSocket**: ws://localhost:3000

### Test Users

| Username | Password | Role |
|----------|----------|------|
| david    | 1234     | User |
| sarah    | 1234     | User |
| admin    | admin    | Admin |

## Project Structure

```
TestImages/
├── server/          # Backend application
├── client/          # Frontend React application
├── shared/          # Shared TypeScript types
├── docs/            # Comprehensive documentation
└── docker-compose.yml
```

## Documentation

- [Architecture Overview](ARCHITECTURE.md)
- [API Documentation](docs/api/README.md)
- [Development Guide](docs/development/setup.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Code Style Guide](CODE_STYLE.md)

## Development Scripts

```bash
# Development
npm run dev              # Start both server and client
npm run dev:server       # Start server only
npm run dev:client       # Start client only

# Build
npm run build            # Build all workspaces
npm run build:server     # Build server only
npm run build:client     # Build client only

# Code Quality
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting

# Utilities
npm run reset            # Reset data to initial state
npm run simulate:camera  # Simulate camera adding images
```

## Key Features

### 1. Queue Management
- FIFO processing with automatic assignment
- Timeout-based return to queue
- Prevent duplicate assignments

### 2. Real-time Communication
- WebSocket updates for all state changes
- Live queue status
- User activity tracking

### 3. Statistics & Monitoring
- Per-user performance metrics
- System-wide statistics
- Processing time tracking

### 4. English-Only Code Policy
This project enforces English-only code through:
- ESLint rules (eslint-plugin-ascii)
- Pre-commit hooks
- IDE configuration

See [English-Only Guidelines](docs/guidelines/english-only.md) for details.

## Docker Deployment

### Quick Start with Docker

```bash
# Copy environment variables
cp .env.example .env

# Build and start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost
# Backend API: http://localhost:3000/api
```

### Docker Commands

```bash
# Start services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Rebuild specific service
docker-compose build server
docker-compose build client

# Run commands in containers
docker-compose exec server npm run reset
docker-compose exec server npm run seed
```

### Docker Services

- **server**: Backend Node.js application (port 3000)
- **client**: Frontend React application served by nginx (port 80)

Both services include health checks and automatic restart policies.

## Testing

This project provides testing infrastructure but **no pre-written tests**. Writing comprehensive tests is part of the QA assessment.

Testing frameworks included:
- **Backend**: Jest + Supertest
- **Frontend**: Vitest + React Testing Library + Playwright

See [Testing Guide](docs/development/testing.md) for details.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on:
- Code style and naming conventions
- Commit message format
- Pull request process
- English-only code policy

## License

MIT

---

**Note**: This system is designed for QA assessment purposes. It uses JSON file storage instead of a database and simplified authentication for ease of testing.
