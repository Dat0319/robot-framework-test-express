FROM node:18-alpine

# Set working directory
WORKDIR /app

# Use a more stable mirror (Aliyun or TUNA)
# RUN sed -i 's/mirrors.aliyun.com/dl-cdn.alpinelinux.org/g' /etc/apk/repositories && \
#     apk update && \
#     apk add --no-cache ca-certificates && \
#     update-ca-certificates

# Install CA certificates and update them
# RUN apk add --no-cache ca-certificates && \
#     update-ca-certificates && \
#     apk update

# Install system dependencies (no --allow-untrusted!)
# RUN apk add --no-cache python3 make g++ postgresql-client

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm i

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Create necessary directories with correct ownership
RUN mkdir -p /app/uploads /app/exports /app/logs && \
    chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose app port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node src/healthcheck.js

# Start the application
CMD ["npm", "start"]
