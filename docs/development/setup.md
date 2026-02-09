# Development Setup Guide

This guide covers the complete setup process for the Face Recognition QA System development environment.

## Prerequisites

### Required Software

- **Node.js**: Version 18 or higher
- **npm**: Version 9 or higher
- **Git**: Latest version
- **Docker**: Latest version (optional, for containerized development)
- **Docker Compose**: Latest version (optional, for containerized development)

### Recommended Tools

- **Visual Studio Code**: With recommended extensions (ESLint, Prettier, TypeScript)
- **Postman** or **Insomnia**: For API testing
- **Chrome DevTools**: For WebSocket debugging

## Initial Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd TestImages
```

### 2. Install Dependencies

The project uses npm workspaces to manage dependencies across multiple packages.

```bash
# Install all dependencies (root, server, client, shared)
npm run install:all
```

This will install dependencies for:
- Root workspace (development tools)
- Server workspace (backend dependencies)
- Client workspace (frontend dependencies)
- Shared workspace (type definitions)

### 3. Verify Installation

Check that all workspaces are properly configured:

```bash
# Verify TypeScript compilation
npm run build

# Check for linting errors
npm run lint
```

## Environment Configuration

### Server Configuration

1. Create environment file:

```bash
cd server
cp .env.example .env
```

2. Edit `.env` file with your configuration:

```bash
# Server Configuration
NODE_ENV=development
PORT=3000
HOST=0.0.0.0

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
CORS_CREDENTIALS=true

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# Queue Configuration
IMAGE_PROCESSING_TIMEOUT=60000
MAX_QUEUE_SIZE=1000

# Logging Configuration
LOG_LEVEL=info
LOG_DIR=logs
LOG_MAX_SIZE=10485760
LOG_MAX_FILES=5

# Data File Paths (optional - defaults are provided)
# USERS_DATA_FILE=./data/users.json
# IMAGES_DATA_FILE=./data/images.json
```

### Client Configuration

The client uses Vite and doesn't require an `.env` file for basic development. The default configuration connects to `http://localhost:3000`.

To customize the API endpoint, create `client/.env`:

```bash
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
```

## Running the Application

### Development Mode

#### Option 1: Run Everything (Recommended)

Start both server and client concurrently:

```bash
npm run dev
```

This starts:
- Backend server on `http://localhost:3000`
- Frontend client on `http://localhost:5173`

#### Option 2: Run Separately

Start server only:

```bash
npm run dev:server
```

Start client only (in another terminal):

```bash
npm run dev:client
```

### Access Points

Once running, you can access:

- **Frontend Application**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **API Health Check**: http://localhost:3000/api/system/health
- **WebSocket**: ws://localhost:3000

### Test Users

Use these credentials to log in:

| Username | Password | Role  |
|----------|----------|-------|
| david    | 1234     | user  |
| sarah    | 1234     | user  |
| admin    | admin    | admin |

## Docker Development

### Quick Start

```bash
# Build and start all services
docker-compose up --build

# Run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Access Points (Docker)

- **Frontend**: http://localhost (port 80)
- **Backend API**: http://localhost:3000/api

### Docker Commands

```bash
# Rebuild specific service
docker-compose build server
docker-compose build client

# Execute commands in running container
docker-compose exec server npm run reset
docker-compose exec server npm run seed

# View service logs
docker-compose logs -f server
docker-compose logs -f client

# Stop and remove volumes
docker-compose down -v
```

## IDE Setup

### Visual Studio Code

#### Recommended Extensions

The project includes `.vscode/extensions.json` with recommended extensions:

- **ESLint** - Linting support
- **Prettier** - Code formatting
- **TypeScript** - Language support
- **Tailwind CSS IntelliSense** - CSS class suggestions
- **GitLens** - Git integration

Install all recommended extensions:

1. Open VS Code Command Palette (Ctrl+Shift+P / Cmd+Shift+P)
2. Type "Extensions: Show Recommended Extensions"
3. Install all workspace recommendations

#### Settings

The project includes `.vscode/settings.json` configured with:

- Format on save enabled
- ESLint auto-fix on save
- Unicode character highlighting (for English-only enforcement)
- Recommended TypeScript settings

## Project Structure Overview

```
TestImages/
├── server/               # Backend application
│   ├── src/             # Source code
│   ├── data/            # JSON data files
│   ├── logs/            # Application logs
│   └── scripts/         # Utility scripts
├── client/              # Frontend application
│   ├── src/             # Source code
│   └── public/          # Static assets
├── shared/              # Shared TypeScript types
│   └── types/           # Type definitions
└── docs/                # Documentation
```

## Utility Scripts

### Reset Data

Reset all images to initial state (clears processing status):

```bash
npm run reset
```

### Seed Data

Add mock data to the system:

```bash
npm run seed
```

### Simulate Camera

Simulate camera adding new images to the queue:

```bash
npm run simulate:camera
```

This script periodically adds new images to simulate a real camera feed.

## Code Quality Tools

### Linting

Run ESLint to check for code issues:

```bash
# Lint all files
npm run lint

# Lint and auto-fix issues
npm run lint -- --fix
```

### Formatting

Format code with Prettier:

```bash
# Check formatting
npm run format:check

# Format all files
npm run format
```

### Type Checking

Verify TypeScript types without building:

```bash
# Check all workspaces
npm run build

# Check server only
npm run build:server

# Check client only
npm run build:client
```

## Git Hooks

The project uses Husky for Git hooks:

### Pre-commit Hook

Automatically runs on every commit:
- Validates English-only code (no non-ASCII characters in identifiers)
- Runs ESLint on staged files
- Prevents commit if violations found

To bypass (not recommended):

```bash
git commit --no-verify -m "Your message"
```

## Troubleshooting Setup

### Port Already in Use

If port 3000 or 5173 is in use:

**Option 1**: Change the port in configuration
- Server: Edit `server/.env` and change `PORT=3000`
- Client: Vite will automatically try the next available port

**Option 2**: Kill the process using the port

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <process-id> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Module Not Found Errors

Clear and reinstall dependencies:

```bash
# Remove all node_modules
rm -rf node_modules server/node_modules client/node_modules shared/node_modules

# Remove package-lock files
rm -rf package-lock.json server/package-lock.json client/package-lock.json shared/package-lock.json

# Reinstall
npm run install:all
```

### TypeScript Compilation Errors

Ensure you're using the correct TypeScript version:

```bash
# Check version
npx tsc --version

# Should be 5.3.3 or higher
```

### WebSocket Connection Failed

1. Ensure server is running on port 3000
2. Check CORS configuration in `server/.env`
3. Verify firewall isn't blocking the connection
4. Check browser console for specific error messages

### Data Files Not Found

Ensure data files exist:

```bash
ls server/data/users.json
ls server/data/images.json
```

If missing, run the seed script:

```bash
npm run seed
```

## Next Steps

After completing setup:

1. Read [Testing Guide](./testing.md) - Learn about the testing infrastructure
2. Read [Architecture Overview](../architecture/overview.md) - Understand the system architecture
3. Read [English-Only Guidelines](../guidelines/english-only.md) - Important coding standards
4. Read [API Documentation](../api/README.md) - Learn about available endpoints

## Getting Help

- Check [Troubleshooting Guide](./troubleshooting.md) for common issues
- Review [Contributing Guidelines](../../CONTRIBUTING.md) before making changes
- Check existing documentation in the `docs/` directory
