# Troubleshooting Guide

This guide covers common issues and their solutions for the Face Recognition QA System.

## Table of Contents

- [Installation Issues](#installation-issues)
- [Server Issues](#server-issues)
- [Client Issues](#client-issues)
- [Docker Issues](#docker-issues)
- [WebSocket Issues](#websocket-issues)
- [Authentication Issues](#authentication-issues)
- [Queue Issues](#queue-issues)
- [Performance Issues](#performance-issues)

## Installation Issues

### npm install Fails

**Problem**: Dependency installation fails with errors.

**Solutions**:

1. Clear npm cache:
```bash
npm cache clean --force
```

2. Delete lock files and node_modules:
```bash
rm -rf node_modules package-lock.json
rm -rf server/node_modules server/package-lock.json
rm -rf client/node_modules client/package-lock.json
rm -rf shared/node_modules shared/package-lock.json
npm run install:all
```

3. Check Node.js version:
```bash
node --version  # Should be 18+
npm --version   # Should be 9+
```

4. Update npm:
```bash
npm install -g npm@latest
```

### Workspace Resolution Errors

**Problem**: npm can't resolve workspace dependencies.

**Solution**:

Ensure you're using npm workspaces correctly:

```bash
# From project root only
npm run install:all

# Don't install from individual workspace directories
```

### Permission Errors

**Problem**: EACCES or permission denied errors.

**Solutions**:

**Linux/Mac**:
```bash
sudo chown -R $USER:$USER ~/.npm
sudo chown -R $USER:$USER .
```

**Windows**: Run terminal as Administrator

## Server Issues

### Port Already in Use

**Problem**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solutions**:

1. Find and kill process using port 3000:

**Windows**:
```bash
netstat -ano | findstr :3000
taskkill /PID <process-id> /F
```

**Linux/Mac**:
```bash
lsof -ti:3000 | xargs kill -9
```

2. Change server port:
```bash
# Edit server/.env
PORT=3001
```

### TypeScript Compilation Errors

**Problem**: Build fails with TypeScript errors.

**Solutions**:

1. Clean build directory:
```bash
cd server
rm -rf dist
npm run build
```

2. Check TypeScript version:
```bash
npx tsc --version  # Should be 5.3.3+
```

3. Verify tsconfig.json is valid:
```bash
npx tsc --showConfig
```

4. Check for shared types issues:
```bash
cd shared
npm run build
cd ../server
npm run build
```

### Module Not Found Errors

**Problem**: `Cannot find module '@face-recognition-qa/shared'`

**Solutions**:

1. Rebuild shared package:
```bash
cd shared
npm run build
```

2. Reinstall dependencies:
```bash
npm run install:all
```

3. Verify workspace links:
```bash
ls -la server/node_modules/@face-recognition-qa/shared
```

### Server Crashes on Startup

**Problem**: Server starts but immediately crashes.

**Solutions**:

1. Check logs for error details:
```bash
cd server
npm run dev
# Read error output carefully
```

2. Verify data files exist:
```bash
ls server/data/users.json
ls server/data/images.json
```

3. Reset data if corrupted:
```bash
npm run reset
```

4. Verify environment variables:
```bash
cat server/.env
```

### JWT Secret Warning

**Problem**: "WARNING: Using default JWT secret"

**Solution**:

Set a strong JWT secret in `server/.env`:
```bash
JWT_SECRET=$(openssl rand -base64 32)
echo "JWT_SECRET=$JWT_SECRET" >> server/.env
```

## Client Issues

### Vite Build Fails

**Problem**: Client build fails with errors.

**Solutions**:

1. Clear Vite cache:
```bash
cd client
rm -rf node_modules/.vite
npm run build
```

2. Check for syntax errors:
```bash
npm run type-check
```

3. Verify imports are correct:
```bash
# Check for missing imports or circular dependencies
npm run lint
```

### White Screen / App Not Loading

**Problem**: Browser shows blank page or loading spinner forever.

**Solutions**:

1. Check browser console for errors (F12)

2. Verify API endpoint is correct:
```javascript
// client/src/services/api.ts
const API_URL = 'http://localhost:3000/api';
```

3. Check network tab for failed requests

4. Verify server is running:
```bash
curl http://localhost:3000/api/system/health
```

5. Clear browser cache and local storage

### React Component Errors

**Problem**: "Cannot read property of undefined" errors in components.

**Solutions**:

1. Check prop types:
```typescript
// Ensure all props are properly typed and passed
```

2. Add null checks:
```typescript
// Use optional chaining
const name = user?.displayName ?? 'Unknown';
```

3. Check store initialization:
```typescript
// Ensure Zustand stores are properly initialized
```

### Hot Reload Not Working

**Problem**: Changes don't reflect without full page reload.

**Solutions**:

1. Restart Vite dev server:
```bash
cd client
npm run dev
```

2. Check for ESLint/TypeScript errors (blocking hot reload)

3. Clear Vite cache:
```bash
rm -rf node_modules/.vite
```

## Docker Issues

### Docker Build Fails

**Problem**: `docker-compose build` fails.

**Solutions**:

1. Check Docker is running:
```bash
docker --version
docker-compose --version
```

2. Clean Docker cache:
```bash
docker system prune -a
```

3. Check Dockerfile syntax:
```bash
docker build -f server/Dockerfile server
```

4. Verify .dockerignore files:
```bash
cat server/.dockerignore
cat client/.dockerignore
```

### Container Keeps Restarting

**Problem**: Service shows as "Restarting" in `docker-compose ps`.

**Solutions**:

1. Check container logs:
```bash
docker-compose logs -f server
docker-compose logs -f client
```

2. Check health check:
```bash
docker-compose ps
# Look at health status
```

3. Inspect container:
```bash
docker-compose exec server sh
# Or if not running:
docker run -it testimages-server sh
```

4. Verify environment variables:
```bash
docker-compose config
```

### Cannot Connect to Container

**Problem**: Cannot access services at localhost:3000 or localhost:80.

**Solutions**:

1. Verify ports are exposed:
```bash
docker-compose ps
# Check port mappings (e.g., 0.0.0.0:3000->3000/tcp)
```

2. Check if ports are actually listening:
```bash
netstat -tuln | grep 3000
netstat -tuln | grep 80
```

3. Check Docker network:
```bash
docker network ls
docker network inspect testimages_default
```

4. Try accessing from container:
```bash
docker-compose exec server curl http://localhost:3000/api/system/health
```

### Volume Permission Issues

**Problem**: Permission denied errors in Docker containers.

**Solutions**:

1. Check volume permissions:
```bash
ls -la server/data/
ls -la server/logs/
```

2. Fix permissions:
```bash
sudo chown -R $USER:$USER server/data server/logs
```

3. Verify Docker user configuration in Dockerfile

## WebSocket Issues

### WebSocket Connection Failed

**Problem**: "WebSocket connection to 'ws://localhost:3000' failed"

**Solutions**:

1. Verify server is running:
```bash
curl http://localhost:3000/api/system/health
```

2. Check CORS configuration in server/.env:
```bash
CORS_ORIGIN=http://localhost:5173
CORS_CREDENTIALS=true
```

3. Check browser console for specific error

4. Test WebSocket directly:
```javascript
// In browser console
const socket = io('http://localhost:3000');
socket.on('connect', () => console.log('Connected'));
socket.on('connect_error', (err) => console.error('Error:', err));
```

5. Check firewall rules (allow port 3000)

### WebSocket Disconnects Frequently

**Problem**: Socket keeps disconnecting and reconnecting.

**Solutions**:

1. Check server logs for errors

2. Increase timeout values:
```javascript
// client/src/services/socketService.ts
const socket = io(WS_URL, {
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
});
```

3. Check network stability

4. Verify server isn't crashing (check logs)

### Real-time Updates Not Working

**Problem**: UI doesn't update when other users make changes.

**Solutions**:

1. Verify WebSocket is connected:
```javascript
// Check in browser console
console.log(socket.connected);
```

2. Check event listeners are registered:
```javascript
// client/src/hooks/useSocket.ts
// Ensure all events are being listened to
```

3. Verify server is emitting events:
```bash
# Check server logs for emit statements
docker-compose logs -f server | grep "emit"
```

4. Test with multiple browser windows

## Authentication Issues

### Login Fails with Valid Credentials

**Problem**: Correct username/password returns error.

**Solutions**:

1. Verify user exists in data file:
```bash
cat server/data/users.json
```

2. Check server logs for authentication errors:
```bash
docker-compose logs -f server
```

3. Reset user data:
```bash
npm run reset
```

4. Verify JWT secret is set:
```bash
cat server/.env | grep JWT_SECRET
```

### Token Expired Errors

**Problem**: "Token has expired" error after short time.

**Solutions**:

1. Check token expiration setting:
```bash
# server/.env
JWT_EXPIRES_IN=24h  # Increase if needed
```

2. Verify system time is correct:
```bash
date
```

3. Check token generation logic in server

### Unauthorized Errors on API Calls

**Problem**: Authenticated requests return 401 Unauthorized.

**Solutions**:

1. Verify token is being sent:
```javascript
// Check browser Network tab > Headers
// Should see: Authorization: Bearer <token>
```

2. Check auth middleware:
```bash
# server logs should show authentication attempts
docker-compose logs -f server | grep auth
```

3. Verify token format and contents:
```javascript
// In browser console
const token = localStorage.getItem('auth-token');
console.log(token);
// Decode at jwt.io to verify claims
```

4. Check CORS headers allow credentials

## Queue Issues

### Queue Empty When Images Exist

**Problem**: "No images available" but images exist in system.

**Solutions**:

1. Check image statuses:
```bash
cat server/data/images.json | grep status
```

2. All images might be assigned or completed. Reset data:
```bash
npm run reset
```

3. Check for timeout issues:
```bash
# server logs
docker-compose logs -f server | grep timeout
```

### Images Not Timing Out

**Problem**: Images remain assigned forever without timing out.

**Solutions**:

1. Verify timeout configuration:
```bash
# server/.env
IMAGE_PROCESSING_TIMEOUT=60000  # 60 seconds
```

2. Check timeout service is running:
```bash
# Look for timeout reset logs
docker-compose logs -f server | grep "Reset timed out"
```

3. Verify system time is correct

### Duplicate Image Assignments

**Problem**: Same image assigned to multiple users.

**Solutions**:

1. Check for race conditions in queue service

2. Review server logs for assignment events:
```bash
docker-compose logs -f server | grep "Assigned image"
```

3. Verify repository update logic

## Performance Issues

### Slow API Response Times

**Problem**: API calls take too long to respond.

**Solutions**:

1. Check server CPU/memory usage:
```bash
docker stats
```

2. Review server logs for errors:
```bash
docker-compose logs -f server
```

3. Check data file sizes:
```bash
ls -lh server/data/
```

4. Optimize JSON file operations if large

5. Enable response compression (already configured)

### High Memory Usage

**Problem**: Server or client using excessive memory.

**Solutions**:

1. Monitor memory usage:
```bash
docker stats
```

2. Check for memory leaks in code

3. Restart services:
```bash
docker-compose restart
```

4. Limit Docker memory:
```yaml
# docker-compose.yml
services:
  server:
    deploy:
      resources:
        limits:
          memory: 512M
```

### Slow Frontend Rendering

**Problem**: UI is slow or unresponsive.

**Solutions**:

1. Check browser console for errors

2. Profile with React DevTools

3. Verify unnecessary re-renders:
```javascript
// Use React.memo for expensive components
```

4. Check WebSocket event frequency

5. Clear browser cache

## Data Issues

### Data File Corrupted

**Problem**: Server fails to read users.json or images.json.

**Solutions**:

1. Validate JSON:
```bash
cat server/data/users.json | jq .
cat server/data/images.json | jq .
```

2. Restore from backup:
```bash
cp server/data/users.json.backup server/data/users.json
```

3. Reset to defaults:
```bash
npm run reset
```

### Data Not Persisting

**Problem**: Changes lost after restart.

**Solutions**:

1. Check file write permissions:
```bash
ls -la server/data/
```

2. Verify volume mounts (Docker):
```bash
docker-compose config | grep volumes
```

3. Check for file write errors in logs

## Getting More Help

If issues persist:

1. Check GitHub Issues (if applicable)
2. Review [Setup Guide](./setup.md) for configuration
3. Review [Deployment Guide](./deployment.md) for production issues
4. Check [Architecture Documentation](../architecture/overview.md) for understanding
5. Enable debug logging:
```bash
# server/.env
LOG_LEVEL=debug
```

## Reporting Issues

When reporting issues, include:

1. Error messages (full stack trace)
2. Steps to reproduce
3. Environment details (OS, Node version, Docker version)
4. Log output (server and client)
5. Browser console output (for client issues)
6. Configuration files (without secrets)
