*** Variables ***
# Valid Login Data
&{VALID_LOGIN_DATA}             username=${VALID_USERNAME}
...                             password=${VALID_PASSWORD}

# Invalid Login Data
&{INVALID_LOGIN_DATA}           username=${INVALID_USERNAME}
...                             password=${INVALID_PASSWORD}

# Product Test Data
&{NEW_PRODUCT_DATA}             name=Test Product
...                             description=A test product for automation
...                             price=99.99
...                             category=Electronics
...                             stock=50

&{UPDATE_PRODUCT_DATA}          name=Updated Test Product
...                             description=Updated test product description
...                             price=149.99
...                             category=Electronics
...                             stock=25

# Expected Response Schemas
@{REQUIRED_LOGIN_FIELDS}        token
...                             refresh_token
...                             user_id
...                             expires_in

@{REQUIRED_PRODUCT_FIELDS}      id
...                             name
...                             description
...                             price
...                             category
...                             stock
...                             created_at
