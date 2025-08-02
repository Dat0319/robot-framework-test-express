# API Test Backend Makefile

.PHONY: help install dev build up down logs clean test backup restore

# Default target
help:
	@echo "Available commands:"
	@echo "  install     - Install dependencies"
	@echo "  dev         - Start development server"
	@echo "  build       - Build Docker images"
	@echo "  up          - Start all services"
	@echo "  down        - Stop all services"
	@echo "  logs        - View logs"
	@echo "  clean       - Clean up containers and volumes"
	@echo "  test        - Run tests"
	@echo "  backup      - Create database backup"
	@echo "  restore     - Restore database from backup"
	@echo "  migrate     - Run database migrations"
	@echo "  seed        - Run database seeders"
	@echo "  shell       - Access application shell"

# Install dependencies
install:
	npm install

# Start development server
dev:
	npm run dev

# Build Docker images
build:
	docker-compose build

# Start all services
up:
	docker-compose up -d

# Stop all services
down:
	docker-compose down

# View logs
logs:
	docker-compose logs -f

# Clean up containers and volumes
clean:
	docker-compose down -v --remove-orphans
	docker system prune -f

# Run tests
test:
	npm test

# Create database backup
backup:
	docker-compose exec postgres_backup /backup.sh

# Restore database from backup
restore:
	@echo "Please specify backup file: make restore BACKUP_FILE=backup_file.sql.gz"
	@if [ -z "$(BACKUP_FILE)" ]; then exit 1; fi
	docker-compose exec postgres psql -U api_user -d api_test_db < /backups/$(BACKUP_FILE)

# Run database migrations
migrate:
	docker-compose exec api npm run db:migrate

# Run database seeders
seed:
	docker-compose exec api npm run db:seed

# Access application shell
shell:
	docker-compose exec api sh

# Reset database
reset-db:
	docker-compose exec api npm run db:reset

# Check service health
health:
	@echo "Checking service health..."
	@curl -s http://localhost:3000/health | jq .
	@echo ""
	@curl -s http://localhost:3000/health/detailed | jq .

# Start development environment
dev-up: build up migrate seed
	@echo "Development environment started!"
	@echo "API: http://localhost:3000"
	@echo "API Docs: http://localhost:3000/api"
	@echo "Health Check: http://localhost:3000/health"

# Quick start for development
quick-start: dev-up health

# Production deployment
prod-up:
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# View API documentation
docs:
	@echo "Opening API documentation..."
	@open http://localhost:3000/api 2>/dev/null || xdg-open http://localhost:3000/api 2>/dev/null || echo "Please visit http://localhost:3000/api"