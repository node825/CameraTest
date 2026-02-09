# Deployment Guide

This guide covers deployment procedures for the Face Recognition QA System.

## Deployment Overview

The system can be deployed in several ways:

1. **Docker Compose** (Recommended) - Complete containerized deployment
2. **Manual Deployment** - Traditional server deployment
3. **Development Mode** - For testing and development

## Docker Deployment

### Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- 2GB+ available RAM
- 5GB+ available disk space

### Quick Start

1. Clone the repository:

```bash
git clone <repository-url>
cd TestImages
```

2. Configure environment:

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Build and start services:

```bash
docker-compose up --build -d
```

4. Verify deployment:

```bash
# Check service status
docker-compose ps

# Check logs
docker-compose logs -f

# Test health endpoint
curl http://localhost:3000/api/system/health
```

### Docker Configuration

#### Environment Variables

Create `.env` file in the project root:

```bash
# Node Environment
NODE_ENV=production

# Server Configuration
PORT=3000
HOST=0.0.0.0

# CORS Configuration
CORS_ORIGIN=http://localhost
CORS_CREDENTIALS=true

# JWT Configuration
JWT_SECRET=your-secure-secret-key-minimum-32-characters
JWT_EXPIRES_IN=24h

# Queue Configuration
IMAGE_PROCESSING_TIMEOUT=60000
MAX_QUEUE_SIZE=1000

# Logging Configuration
LOG_LEVEL=info
LOG_DIR=/app/logs
LOG_MAX_SIZE=10485760
LOG_MAX_FILES=5
```

**Important**: Always use a strong, unique `JWT_SECRET` in production.

#### Docker Compose Services

The `docker-compose.yml` defines two services:

**Server Service**:
- Backend Node.js application
- Exposed on port 3000
- Includes health checks
- Automatic restart on failure

**Client Service**:
- Frontend React application
- Served by nginx on port 80
- Proxies API and WebSocket requests to server
- Includes health checks
- Automatic restart on failure

### Docker Commands

#### Basic Operations

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart specific service
docker-compose restart server
docker-compose restart client

# View logs
docker-compose logs -f
docker-compose logs -f server
docker-compose logs -f client

# View service status
docker-compose ps
```

#### Building

```bash
# Rebuild all services
docker-compose build

# Rebuild specific service
docker-compose build server
docker-compose build client

# Rebuild and start
docker-compose up --build
```

#### Maintenance

```bash
# Execute command in running container
docker-compose exec server npm run reset
docker-compose exec server npm run seed

# Access container shell
docker-compose exec server sh
docker-compose exec client sh

# Remove all containers and volumes
docker-compose down -v

# Remove all containers, volumes, and images
docker-compose down -v --rmi all
```

### Health Checks

Both services include health checks:

**Server Health Check**:
- Endpoint: `http://localhost:3000/api/system/health`
- Interval: 30s
- Timeout: 10s
- Retries: 3

**Client Health Check**:
- Command: `curl -f http://localhost/`
- Interval: 30s
- Timeout: 10s
- Retries: 3

Check health status:

```bash
docker-compose ps
```

### Nginx Configuration

The client service uses nginx with the following configuration:

- Serves static files from `/usr/share/nginx/html`
- Proxies `/api` requests to backend server
- Proxies `/socket.io` WebSocket connections to backend
- Enables gzip compression
- Handles SPA routing (all routes serve index.html)

Configuration file: `client/nginx.conf`

## Manual Deployment

For traditional server deployment without Docker.

### Prerequisites

- Node.js 18+ installed
- npm 9+ installed
- Process manager (PM2 recommended)

### Build Process

1. Install dependencies:

```bash
npm run install:all
```

2. Build all packages:

```bash
npm run build
```

This compiles:
- Server TypeScript to `server/dist/`
- Client to `client/dist/`
- Shared types to `shared/dist/`

3. Verify builds:

```bash
# Check server build
ls server/dist/

# Check client build
ls client/dist/
```

### Server Deployment

#### Using PM2 (Recommended)

1. Install PM2 globally:

```bash
npm install -g pm2
```

2. Create PM2 ecosystem file (`ecosystem.config.js`):

```javascript
module.exports = {
  apps: [
    {
      name: 'face-recognition-server',
      cwd: './server',
      script: 'dist/app.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
```

3. Start with PM2:

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

4. Monitor:

```bash
pm2 status
pm2 logs face-recognition-server
pm2 monit
```

#### Using Node Directly

```bash
cd server
NODE_ENV=production node dist/app.js
```

### Client Deployment

#### Option 1: Serve with Nginx

1. Copy built files to web server directory:

```bash
cp -r client/dist/* /var/www/face-recognition-qa/
```

2. Configure Nginx (`/etc/nginx/sites-available/face-recognition-qa`):

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/face-recognition-qa;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket proxy
    location /socket.io {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

3. Enable site and reload:

```bash
sudo ln -s /etc/nginx/sites-available/face-recognition-qa /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Option 2: Serve with Static File Server

```bash
npm install -g serve
cd client/dist
serve -s . -l 80
```

## Security Considerations

### Production Checklist

- [ ] Use strong JWT secret (minimum 32 characters, random)
- [ ] Enable HTTPS (use Let's Encrypt or similar)
- [ ] Configure proper CORS origins (not wildcard)
- [ ] Set secure HTTP headers (Helmet.js is included)
- [ ] Use environment variables for secrets (never commit)
- [ ] Disable debug logging (`LOG_LEVEL=info` or `warn`)
- [ ] Run services as non-root user (Docker images do this)
- [ ] Set up firewall rules
- [ ] Regular security updates

### Environment Variables

Never commit sensitive values to version control:

```bash
# Bad - don't do this
JWT_SECRET=default-secret

# Good - use strong random values
JWT_SECRET=$(openssl rand -base64 32)
```

### HTTPS Setup

For production, always use HTTPS:

#### With Let's Encrypt (Certbot)

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

Update nginx configuration to redirect HTTP to HTTPS.

## Monitoring and Logs

### Log Files

**Server logs** (Docker):
- Location: `/app/logs/` inside container
- Access: `docker-compose logs -f server`

**Server logs** (Manual):
- Location: `server/logs/`
- Files: `combined.log`, `error.log`

**Client logs** (nginx):
- Access: `docker-compose logs -f client`

### Application Monitoring

Check system health:

```bash
# Health check endpoint
curl http://localhost:3000/api/system/health

# Expected response
{
  "success": true,
  "data": {
    "status": "ok",
    "uptime": 123456,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "components": {
      "database": "ok",
      "queue": "ok",
      "websocket": "ok"
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Metrics to Monitor

- Server uptime
- Memory usage
- CPU usage
- Response times
- Queue length
- Active WebSocket connections
- Error rates

## Backup and Recovery

### Data Files

The system uses JSON files for data storage:

```bash
server/data/users.json     # User data
server/data/images.json    # Image data
```

**Backup regularly**:

```bash
# Manual backup
cp server/data/users.json server/data/users.json.backup
cp server/data/images.json server/data/images.json.backup

# With timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
cp server/data/users.json server/data/users_$TIMESTAMP.json
cp server/data/images.json server/data/images_$TIMESTAMP.json
```

**Docker backup**:

```bash
# Copy from container
docker cp testimages-server-1:/app/data/images.json ./images.json.backup
```

### Reset Data

Reset system to initial state:

```bash
# Docker
docker-compose exec server npm run reset

# Manual
cd server
npm run reset
```

## Scaling Considerations

### Horizontal Scaling

For multiple server instances:

1. **Shared State** - Use Redis for shared session state
2. **Load Balancer** - Use nginx or HAProxy
3. **WebSocket Sticky Sessions** - Configure load balancer for WebSocket support

### Vertical Scaling

Adjust Docker resource limits:

```yaml
services:
  server:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G
```

## Troubleshooting Deployment

### Server Won't Start

1. Check logs:
```bash
docker-compose logs server
```

2. Verify environment variables:
```bash
docker-compose config
```

3. Check port availability:
```bash
netstat -tuln | grep 3000
```

### Client Can't Connect to Server

1. Verify CORS configuration
2. Check nginx proxy settings
3. Verify WebSocket proxy is configured
4. Check firewall rules

### Memory Issues

1. Check Docker memory limits
2. Monitor memory usage: `docker stats`
3. Increase container limits if needed
4. Check for memory leaks in logs

### Performance Issues

1. Enable gzip compression
2. Check database (JSON file) size
3. Monitor active connections
4. Review timeout settings
5. Check system resources

## Rollback Procedure

If deployment fails:

1. Stop new deployment:
```bash
docker-compose down
```

2. Restore previous version:
```bash
git checkout <previous-commit>
docker-compose up --build -d
```

3. Restore data backups if needed:
```bash
cp server/data/images.json.backup server/data/images.json
```

## Related Documentation

- [Setup Guide](./setup.md) - Development environment setup
- [Troubleshooting Guide](./troubleshooting.md) - Common issues and solutions
- [Architecture Overview](../architecture/overview.md) - System architecture
