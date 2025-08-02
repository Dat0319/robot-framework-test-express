# Robot Framework API Testing Project

A comprehensive Robot Framework test suite for API testing with authentication, product management, and email integration testing.

## 🚀 Quick Start

```bash
# Clone and setup
git clone <your-repo>
cd robot-api-tests

# Install dependencies
pip install -r requirements.txt

# Run smoke tests
./run_tests.sh --smoke

# View results
open results/latest/report.html
```

## 📁 Project Structure

```
robot-api-tests/
├── requirements.txt              # Python dependencies
├── run_tests.sh                 # Test execution script
├── tests/
│   ├── auth/
│   │   └── auth_tests.robot     # Authentication tests
│   ├── products/
│   │   └── product_tests.robot  # Product API tests
│   ├── integration/
│   │   └── email_tests.robot    # Email integration tests
│   └── resources/
│       ├── keywords/            # Reusable keywords
│       │   ├── auth_keywords.robot
│       │   ├── product_keywords.robot
│       │   └── common_keywords.robot
│       ├── variables/           # Test configuration
│       │   ├── config.robot
│       │   └── test_data.robot
│       └── libraries/           # Custom Python libraries
│           └── custom_library.py
├── results/                     # Test execution results
└── downloads/                   # Downloaded export files
```

## ⚙️ Configuration

### 1. Environment Setup

Edit `tests/resources/variables/config.robot`:

```robot
*** Variables ***
${BASE_URL}                 https://your-api.example.com
${VALID_USERNAME}           your-test-username
${VALID_PASSWORD}           your-test-password
```

### 2. Email Configuration

Edit `tests/integration/email_tests.robot`:

```robot
*** Variables ***
${EMAIL_SERVER}         imap.gmail.com
${TEST_EMAIL}           your-test-email@gmail.com
${EMAIL_PASSWORD}       your-app-password
```

### 3. Gmail App Password Setup

1. Enable 2-factor authentication on your Google account
2. Go to Google Account settings → Security → App passwords
3. Generate an app password for "Mail"
4. Use this password in your test configuration

## 🧪 Running Tests

### Basic Commands

```bash
# Run all tests
./run_tests.sh --all

# Run smoke tests only
./run_tests.sh --smoke

# Run specific test tags
./run_tests.sh --tags "auth,positive"

# Run specific test file
./run_tests.sh --file tests/auth/auth_tests.robot

# Exclude slow tests
./run_tests.sh --exclude "slow"
```

### Advanced Options

```bash
# Run tests in parallel
./run_tests.sh --parallel --tags "products"

# Rerun failed tests
./run_tests.sh --rerun-failed

# Custom output directory
./run_tests.sh --output-dir results/staging_tests

# Set custom variables
./run_tests.sh --variable "BASE_URL:https://staging.example.com"

# Validate tests without running
./run_tests.sh --dry-run

# Clean results before running
./run_tests.sh --clean --smoke
```

### Direct Robot Commands

```bash
# Basic robot command
robot tests/

# With specific tags
robot --include smoke tests/

# Generate reports in custom location
robot --outputdir results/custom tests/

# Set log level
robot --loglevel DEBUG tests/

# Set variables
robot --variable BASE_URL:https://staging.api.com tests/
```

## 📋 Test Categories

### Authentication Tests (`tests/auth/auth_tests.robot`)

- ✅ Valid login credentials
- ❌ Invalid username/password
- 🔄 Token refresh functionality
- 🚪 User logout
- 🔒 Token expiration
- 👤 User info retrieval
- 🛡️ Security validations

**Tags:** `auth`, `smoke`, `positive`, `negative`, `security`

### Product API Tests (`tests/products/product_tests.robot`)

- 📋 Get all products (with pagination)
- 📦 Get product by ID
- ➕ Create new product
- ✏️ Update existing product
- 🗑️ Delete product
- 🔍 Search products (by name, category, price)
- 📊 Bulk operations
- ⚠️ Validation testing
- 🔐 Authorization checks

**Tags:** `products`, `smoke`, `positive`, `negative`, `validation`, `get`, `post`, `put`, `delete`

### Email Integration Tests (`tests/integration/email_tests.robot`)

- 📧 Export trigger and email delivery
- ⏱️ Performance monitoring for large exports
- 🎯 Filtered export verification
- ❌ Export failure notifications
- 🔄 Concurrent export handling
- ⏰ Download link expiration
- 📁 File download and validation

**Tags:** `integration`, `export`, `email`, `performance`

## 🎯 Test Tags Reference

| Tag | Description |
|-----|-------------|
| `smoke` | Critical functionality tests |
| `positive` | Happy path scenarios |
| `negative` | Error handling tests |
| `auth` | Authentication related |
| `products` | Product API tests |
| `integration` | Cross-system tests |
| `security` | Security validations |
| `performance` | Performance tests |
| `validation` | Input validation tests |

## 📊 Test Reports

After test execution, find reports in the results directory:

- **`report.html`** - Main test execution report
- **`log.html`** - Detailed test execution log
- **`output.xml`** - Raw test results (XML format)
- **`test_summary.html`** - Custom summary report

### Sample Report Commands

```bash
# Open latest report
open results/latest/report.html

# Merge multiple test runs
rebot --outputdir results/merged results/run1/output.xml results/run2/output.xml

# Generate report from existing XML
rebot --outputdir results/regenerated results/output.xml
```

## 🔧 Customization

### Adding New Test Keywords

Create new keywords in `tests/resources/keywords/`:

```robot
*** Settings ***
Resource    common_keywords.robot

*** Keywords ***
My Custom Keyword
    [Documentation]    Description of what this keyword does
    [Arguments]    ${param1}    ${param2}=default
    
    # Implementation here
    Log    Processing ${param1} with ${param2}
    RETURN    ${result}
```

### Adding New Test Data

Add test data in `tests/resources/variables/test_data.robot`:

```robot
*** Variables ***
&{MY_TEST_DATA}    key1=value1
...                key2=value2
...                key3=value3

@{MY_TEST_LIST}    item1    item2    item3
```

### Custom Python Libraries

Extend functionality in `tests/resources/libraries/custom_library.py`:

```python
from robot.api.deco import keyword

class CustomLibrary:
    
    @keyword
    def my_custom_function(self, parameter):
        """Custom functionality for tests"""
        # Implementation
        return result
```

## 🐛 Troubleshooting

### Common Issues

1. **Authentication Failures**
   ```
   Check credentials in config.robot
   Verify API endpoints are accessible
   Ensure tokens are not expired
   ```

2. **Email Connection Issues**
   ```
   Verify IMAP settings
   Check app password is correct
   Ensure firewall allows IMAP connections
   ```

3. **Import Errors**
   ```bash
   pip install -r requirements.txt
   python -m robot.libdoc RequestsLibrary
   ```

4. **File Download Issues**
   ```
   Check download directory permissions
   Verify download links are not expired
   Ensure sufficient disk space
   ```

### Debug Mode

```bash
# Run with maximum logging
robot --loglevel TRACE --debugfile debug.txt tests/

# Run single test with debugging
robot --test "Login With Valid Credentials Should Succeed" --loglevel DEBUG tests/auth/
```

### Performance Monitoring

```bash
# Monitor response times
robot --variable LOG_LEVEL:DEBUG --listener ResponseTimeListener tests/

# Run performance-tagged tests only
robot --include performance tests/
```

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: API Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Python
        uses: actions/setup-python@v2
        with:
          python-version: '3.9'
      - name: Install dependencies
        run: pip install -r requirements.txt
      - name: Run tests
        run: ./run_tests.sh --smoke
      - name: Upload results
        uses: actions/upload-artifact@v2
        with:
          name: test-results
          path: results/
```

### Jenkins Pipeline

```groovy
pipeline {
    agent any
    stages {
        stage('Setup') {
            steps {
                sh 'pip install -r requirements.txt'
            }
        }
        stage('Test') {
            steps {
                sh './run_tests.sh --all'
            }
        }
        stage('Report') {
            steps {
                publishHTML([
                    allowMissing: false,
                    alwaysLinkToLastBuild: true,
                    keepAll: true,
                    reportDir: 'results',
                    reportFiles: 'report.html',
                    reportName: 'Robot Framework Report'
                ])
            }
        }
    }
}
```

## 📚 Resources

- [Robot Framework User Guide](https://robotframework.org/robotframework/latest/RobotFrameworkUserGuide.html)
- [RequestsLibrary Documentation](https://marketsquare.github.io/robotframework-requests/)
- [Robot Framework Best Practices](https://github.com/robotframework/HowToWriteGoodTestCases/blob/master/HowToWriteGoodTestCases.rst)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🏗️ Project Structure

- Complete folder structure with separation of concerns
- Reusable keywords organized by functionality
- Centralized configuration and test data management

## 🔐 Authentication Tests

- Login with valid/invalid credentials
- Token refresh and expiration handling
- Logout functionality
- Security validations

## 📦 Product API Tests

- Full CRUD operations (Create, Read, Update, Delete)
- Search and filtering capabilities
- Pagination testing
- Bulk operations and performance tests
- Input validation and error handling

## 📧 Email Integration Tests

- Export functionality with email notifications
- File download and validation
- Performance monitoring for large datasets
- Error handling and failure notifications
- Concurrent export testing

## 🛠️ Utilities & Tools

- Custom Python library with helper functions
- Comprehensive test execution script with multiple options
- Detailed configuration management
- Advanced reporting capabilities

## 📋 Key Features

- Tag-based test organization for flexible test execution
- Parallel test execution support
- Failed test re-run capability
- Environment-specific configuration
- Comprehensive error handling
- Performance monitoring
- Security testing