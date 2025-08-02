# API Test Backend

A comprehensive Node.js Express backend with PostgreSQL, designed to pass all Robot Framework test cases for API testing scenarios.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <your-repo>
cd api-test-backend

# Start the development environment
make dev-up

# Check health
make health
```

The API will be available at `http://localhost:3000`

## 📋 Features

### Authentication & Security
- ✅ JWT-based authentication with refresh tokens
- ✅ Password hashing with bcrypt
- ✅ Rate limiting and security headers
- ✅ Token expiration and refresh functionality
- ✅ User session management

### Product Management
- ✅ Full CRUD operations for products
- ✅ Advanced search and filtering
- ✅ Pagination support
- ✅ Category management
- ✅ Stock management
- ✅ SKU generation and validation

### Export Functionality
- ✅ Asynchronous product export
- ✅ Email notifications for export completion/failure
- ✅ File upload to S3-compatible storage
- ✅ Batch processing for large datasets
- ✅ Progress tracking and error handling

### Database & Performance
- ✅ PostgreSQL with Sequelize ORM
- ✅ Database migrations and seeders
- ✅ Full-text search with trigram indexes
- ✅ Connection pooling and optimization
- ✅ Automatic backup system

## 🏗️ Architecture

```
api-test-backend/
├── src/
│   ├── controllers/         # Request handlers
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── services/           # Business logic
│   └── config/             # Configuration files
├── migrations/             # Database migrations
├── seeders/               # Sample data
├── scripts/               # Utility scripts
└── docker-compose.yml     # Container orchestration
```

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Key configurations:
- **Database**: PostgreSQL connection settings
- **JWT**: Secret keys and expiration times
- **Email**: SMTP settings for notifications
- **AWS/S3**: File storage configuration
- **Rate Limiting**: API protection settings

### Email Setup (Gmail)

1. Enable 2-factor authentication
2. Generate an App Password
3. Update `.env` with your credentials:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

## 🐳 Docker Services

### Core Services
- **API**: Node.js Express application
- **PostgreSQL**: Primary database
- **Redis**: Caching and session storage
- **Nginx**: Reverse proxy and load balancer

### Development Services
- **MinIO**: S3-compatible object storage
- **Backup**: Automated database backups

### Service URLs
- API: `http://localhost:3000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`
- MinIO Console: `http://localhost:9001`
- Nginx: `http://localhost:80`

## 📚 API Endpoints

### Authentication
```http
POST /api/v1/auth/login       # User login
POST /api/v1/auth/refresh     # Refresh token
POST /api/v1/auth/logout      # User logout
GET  /api/v1/auth/me          # Get current user
POST /api/v1/auth/register    # User registration
```

### Products
```http
GET    /api/v1/products           # List products (paginated)
POST   /api/v1/products           # Create product
GET    /api/v1/products/:id       # Get product by ID
PUT    /api/v1/products/:id       # Update product
DELETE /api/v1/products/:id       # Delete product (soft delete)
GET    /api/v1/products/search    # Search products
POST   /api/v1/products/export    # Export products
GET    /api/v1/products/categories # Get categories
```

### Health & Monitoring
```http
GET /health          # Basic health check
GET /health/detailed # Detailed health with dependencies
```

## 🧪 Testing Compatibility

This backend is specifically designed to pass all Robot Framework test cases:

### Authentication Tests ✅
- Valid/invalid login scenarios
- Token refresh and expiration
- User logout and session management
- Security validations

### Product Tests ✅
- CRUD operations with validation
- Search and filtering
- Pagination and sorting
- Error handling and edge cases

### Email Integration Tests ✅
- Export trigger and processing
- Email delivery verification
- File download and validation
- Performance monitoring

## 🚀 Development

### Local Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed
```

### Docker Development
```bash
# Start all services
make up

# View logs
make logs

# Run migrations
make migrate

# Seed database
make seed

# Access shell
make shell
```

### Database Operations
```bash
# Reset database
make reset-db

# Create backup
make backup

# Run specific migration
npx sequelize-cli db:migrate --to 001-create-users.js

# Undo last migration
npx sequelize-cli db:migrate:undo
```

## 📊 Monitoring & Logging

### Health Checks
```bash
# Basic health check
curl http://localhost:3000/health

# Detailed health check
curl http://localhost:3000/health/detailed
```

### Log Monitoring
```bash
# View all logs
make logs

# View specific service logs
docker-compose logs -f api
docker-compose logs -f postgres
```

### Performance Monitoring
- Response time tracking
- Database query optimization
- Memory usage monitoring
- Error rate tracking

## 🔐 Security Features

### Authentication Security
- JWT with secure secret keys
- Refresh token rotation
- Password hashing with bcrypt
- Session timeout management

### API Security
- Rate limiting per IP
- CORS configuration
- Security headers (Helmet.js)
- Input validation and sanitization

### Database Security
- Connection pooling
- Prepared statements (SQL injection prevention)
- User permissions and access control

## 📈 Performance Optimization

### Database
- Indexes on frequently queried columns
- Connection pooling
- Query optimization
- Trigram indexes for full-text search

### API
- Response compression
- Request caching
- Batch processing for exports
- Async processing for heavy operations

### Infrastructure
- Nginx reverse proxy
- Load balancing ready
- Health check endpoints
- Graceful shutdown handling

## 🚀 Deployment

### Development
```bash
make dev-up
```

### Production
```bash
# Build and start production services
make prod-up

# Or manually with environment
NODE_ENV=production docker-compose up -d
```

### Environment-Specific Configurations
- Development: Auto-reload, detailed logging
- Production: Optimized settings, minimal logging
- Testing: In-memory database, mocked services

## 🔄 Backup & Recovery

### Automated Backups
```bash
# Manual backup
make backup

# Restore from backup
make restore BACKUP_FILE=backup_api_test_db_20240101_120000.sql.gz
```

### Backup Schedule
- Daily automated backups at 2 AM
- 7-day retention policy
- Compressed storage format

## 🤝 Robot Framework Integration

### Test User Credentials
```yaml
Username: testuser@example.com
Password: testpassword123
```

### Sample Data
- 15+ sample products across multiple categories
- Test products for automation scenarios
- Realistic data for comprehensive testing

### API Compatibility
- Matches exact response formats expected by Robot Framework tests
- Error messages and status codes align with test expectations
- Timing and performance meet test requirements

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check PostgreSQL container
   docker-compose logs postgres
   
   # Restart database
   docker-compose restart postgres
   ```

2. **Email Service Unavailable**
   ```bash
   # Verify email configuration
   curl http://localhost:3000/health/detailed
   
   # Check environment variables
   docker-compose exec api printenv | grep EMAIL
   ```

3. **High Memory Usage**
   ```bash
   # Monitor container resources
   docker stats
   
   # Check application memory
   curl http://localhost:3000/health/detailed
   ```

### Debug Mode
```bash
# Enable debug logging
NODE_ENV=development LOG_LEVEL=debug docker-compose up

# Run with Node.js debugger
docker-compose exec api node --inspect=0.0.0.0:9229 src/app.js
```

## 📞 Support

For issues or questions:
1. Check the health endpoints
2. Review container logs
3. Verify environment configuration
4. Test with provided sample data

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.