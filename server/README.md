# Face Recognition QA System - Server

Backend server for the Face Recognition QA System, built with Express.js, TypeScript, and Socket.io.

## Features

- **RESTful API**: Express.js endpoints for authentication, image processing, and statistics
- **Real-time Communication**: Socket.io for live queue updates and user activity
- **Queue Management**: FIFO image processing with timeout handling
- **Type Safety**: Strict TypeScript with shared type definitions
- **Validation**: Zod schemas for request validation
- **Logging**: Winston for structured logging
- **English-Only Code**: Enforced through ESLint rules

## Prerequisites

- Node.js 18+
- npm 9+

## Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
```

## Development

```bash
# Start development server with hot reload
npm run dev

# Type checking
npm run typecheck

# Linting
npm run lint

# Format code
npm run format
```

## Scripts

```bash
# Reset all data to initial state
npm run reset

# Seed data with test images
npm run seed

# Simulate camera adding images
npm run simulate:camera
```

## Project Structure

```
server/
├── src/
│   ├── config/          # Configuration management
│   ├── models/          # Error classes and types
│   ├── middleware/      # Express middleware
│   ├── repositories/    # Data access layer
│   ├── services/        # Business logic
│   ├── validators/      # Zod validation schemas
│   ├── controllers/     # API request handlers
│   ├── socket/          # WebSocket handlers
│   ├── utils/           # Helper functions
│   ├── routes.ts        # API routes
│   └── app.ts           # Application entry point
├── scripts/             # Utility scripts
├── data/                # JSON data files
├── logs/                # Log files
└── tests/               # Test files (infrastructure only)
```

## API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Images

- `GET /api/images/next` - Get next image from queue
- `POST /api/images/:id/action` - Process image (match/not_match/skip)
- `GET /api/images/:id` - Get image by ID
- `GET /api/images` - Get all images (admin only)

### Statistics

- `GET /api/stats/user/:userId` - Get user statistics
- `GET /api/stats/system` - Get system statistics
- `GET /api/stats/queue` - Get queue status

### System

- `GET /api/system/health` - Health check
- `POST /api/system/reset` - Reset data (admin only)

## WebSocket Events

### Client → Server

- `connect` - Client connection
- `disconnect` - Client disconnection

### Server → Client

- `image:assigned` - Image assigned to user
- `image:matched` - Image marked as matched
- `image:not_matched` - Image marked as not matched
- `image:skipped` - Image skipped
- `queue:updated` - Queue status changed
- `user:activity` - User activity status changed
- `image:timeout` - Image timed out and returned to queue

## Configuration

Configuration is loaded from environment variables (`.env` file):

- `PORT`: Server port (default: 3000)
- `JWT_SECRET`: Secret for JWT token signing
- `IMAGE_PROCESSING_TIMEOUT`: Timeout for image processing in ms (default: 60000)
- `CORS_ORIGIN`: Allowed CORS origin for client (default: http://localhost:5173)

## Data Storage

Data is stored in JSON files for simplicity:

- `data/users.json`: User accounts
- `data/images.json`: Image queue and processing status

**Note**: This is not suitable for production. Use a proper database for production deployments.

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {}
  },
  "timestamp": "2026-02-09T10:30:00.000Z"
}
```

## Logging

Logs are written to:
- Console (development)
- `logs/server.log` (all environments)

Log levels: error, warn, info, debug

## Testing

Testing infrastructure is provided but no tests are pre-written:

```bash
# Run tests (when implemented)
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Code Quality

- **ESLint**: Enforces English-only code and TypeScript best practices
- **Prettier**: Automatic code formatting
- **TypeScript**: Strict mode enabled
- **Pre-commit hooks**: Validates code before commits

## Security Notes

⚠️ **This is a QA testing system, not production-ready:**

- Passwords stored in plain text (use bcrypt in production)
- Simple JWT authentication (use proper OAuth in production)
- No rate limiting (add in production)
- No HTTPS enforcement (required in production)

## Documentation

- [API Documentation](../docs/api/README.md)
- [Architecture](../docs/architecture/backend.md)
- [Development Guide](../docs/development/setup.md)
- [English-Only Policy](../docs/guidelines/english-only.md)

## Troubleshooting

### Port already in use

```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process
taskkill /PID <pid> /F
```

### TypeScript errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Data corruption

```bash
# Reset to initial state
npm run reset
```

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

## License

MIT
