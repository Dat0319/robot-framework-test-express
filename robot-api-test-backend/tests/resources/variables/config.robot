*** Variables ***
# Base Configuration
${BASE_URL}                     https://api.example.com
${API_VERSION}                  v1
${FULL_API_URL}                 ${BASE_URL}/${API_VERSION}

# Authentication Endpoints
${AUTH_LOGIN_ENDPOINT}          ${FULL_API_URL}/auth/login
${AUTH_REFRESH_ENDPOINT}        ${FULL_API_URL}/auth/refresh
${AUTH_LOGOUT_ENDPOINT}         ${FULL_API_URL}/auth/logout

# Product Endpoints
${PRODUCTS_ENDPOINT}            ${FULL_API_URL}/products
${PRODUCT_BY_ID_ENDPOINT}       ${FULL_API_URL}/products/{id}

# Default Headers
&{DEFAULT_HEADERS}              Content-Type=application/json
...                             Accept=application/json
...                             User-Agent=RobotFramework-Tests

# Test Timeouts
${DEFAULT_TIMEOUT}              30s
${LONG_TIMEOUT}                 60s

# Test Credentials
${VALID_USERNAME}               testuser@example.com
${VALID_PASSWORD}               testpassword123
${INVALID_USERNAME}             invalid@example.com
${INVALID_PASSWORD}             wrongpassword

# Global Variables (will be set during test execution)
${AUTH_TOKEN}                   ${EMPTY}
${REFRESH_TOKEN}                ${EMPTY}
