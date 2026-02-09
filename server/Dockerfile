# Server Dockerfile for Face Recognition QA System

FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY server/package.json ./server/

# Install dependencies
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/server/node_modules ./server/node_modules
COPY --from=deps /app/shared ./shared

# Copy source code
COPY shared/ ./shared/
COPY server/ ./server/

# Build server
WORKDIR /app/server
RUN npm run build

# Production image, copy all the files and run the server
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# Create a non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 serveruser

# Copy necessary files
COPY --from=builder --chown=serveruser:nodejs /app/server/dist ./dist
COPY --from=builder --chown=serveruser:nodejs /app/server/package.json ./
COPY --from=builder --chown=serveruser:nodejs /app/server/node_modules ./node_modules
COPY --from=builder --chown=serveruser:nodejs /app/server/data ./data
COPY --from=builder --chown=serveruser:nodejs /app/shared ./node_modules/@face-recognition-qa/shared

# Switch to non-root user
USER serveruser

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/system/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the server
CMD ["node", "dist/app.js"]
