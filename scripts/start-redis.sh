#!/bin/bash

# Start Redis using Docker Compose for DreamApps2 development

echo "🚀 Starting Redis for DreamApps2..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start Redis services
docker-compose up -d redis

# Wait for Redis to be healthy
echo "⏳ Waiting for Redis to be ready..."
timeout=30
counter=0

while [ $counter -lt $timeout ]; do
    if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
        echo "✅ Redis is ready!"
        break
    fi
    
    counter=$((counter + 1))
    sleep 1
done

if [ $counter -eq $timeout ]; then
    echo "❌ Redis failed to start within $timeout seconds"
    docker-compose logs redis
    exit 1
fi

echo "🎯 Redis is running on localhost:6379"
echo "🔍 Redis Commander (GUI) will be available at http://localhost:8081"
echo ""
echo "To start Redis Commander as well, run:"
echo "  docker-compose up -d redis-commander"
echo ""
echo "To stop Redis:"
echo "  docker-compose down"
echo ""
echo "To view Redis logs:"
echo "  docker-compose logs -f redis"
