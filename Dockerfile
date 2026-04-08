# Multi-stage build for minimal Cloud Run deployment
# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for build)
RUN npm ci

# Copy source files
COPY tsconfig.json ./
COPY src ./src

# Build TypeScript to JavaScript
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Set environment variable for Cloud Run
ENV PORT=8080
ENV NODE_ENV=production

# Cloud Run runs as non-root user
USER node

# Expose port
EXPOSE 8080

# Start the application
CMD ["node", "dist/index.js"]
