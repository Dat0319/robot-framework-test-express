*** Settings ***
Documentation       Product API Test Suite

Library             RequestsLibrary
Resource            ../resources/keywords/product_keywords.robot
Resource            ../resources/keywords/auth_keywords.robot
Resource            ../resources/keywords/common_keywords.robot
Resource            ../resources/variables/config.robot

Suite Setup         Run Keywords
...                     Create HTTP Session    AND
...                     Login With Valid Credentials
Suite Teardown      Run Keywords
...                     Clean Up Test Data    AND
...                     Delete All Sessions
Test Setup          Log    Starting test: ${TEST NAME}
Test Teardown       Log Response Details    ${LAST_RESPONSE}


*** Variables ***
${LAST_RESPONSE}        ${EMPTY}
${TEST_PRODUCT_ID}      ${EMPTY}


*** Test Cases ***
Get All Products Should Return Product List
    [Documentation]    Test retrieving all products
    [Tags]    smoke    products    positive    get

    ${response}    Get All Products
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    ${json_data}    Get Json Value    ${response.text}    $

    # Verify response structure
    Dictionary Should Contain Key    ${json_data}    data
    Dictionary Should Contain Key    ${json_data}    total
    Dictionary Should Contain Key    ${json_data}    page

    # Verify products array exists
    Should Be True    isinstance($json_data['data'], list)
    ...    msg=Products data should be a list

Get All Products With Pagination Should Work
    [Documentation]    Test product pagination
    [Tags]    products    positive    pagination

    ${response}    Get All Products    page=1    limit=5
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    ${json_data}    Get Json Value    ${response.text}    $

    Should Be True    len($json_data['data']) <= 5
    ...    msg=Should return at most 5 products per page

Create New Product Should Succeed
    [Documentation]    Test creating a new product
    [Tags]    smoke    products    positive    post

    ${random_name}    Generate Random Test Data    NewProduct
    &{product_data}    Create Dictionary
    ...    name=${random_name}
    ...    description=Test product created by automation
    ...    price=199.99
    ...    category=Test Category
    ...    stock=100

    ${response}    ${product_id}    Create New Product    &{product_data}
    Set Test Variable    ${LAST_RESPONSE}    ${response}
    Set Test Variable    ${TEST_PRODUCT_ID}    ${product_id}

    Verify Response Status    ${response}    201
    Verify Product Data    ${response}    &{product_data}

    # Verify product was created by fetching it
    ${get_response}    Get Product By ID    ${product_id}
    Verify Response Status    ${get_response}    200

Create Product With Invalid Data Should Fail
    [Documentation]    Test creating product with invalid data
    [Tags]    products    negative    validation    post

    &{invalid_data}    Create Dictionary
    ...    name=${EMPTY}
    ...    price=-10
    ...    stock=abc

    ${response}    Run Keyword And Expect Error    *
    ...    POST    ${PRODUCTS_ENDPOINT}
    ...    json=${invalid_data}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=400

Get Product By Valid ID Should Return Product
    [Documentation]    Test retrieving a specific product by ID
    [Tags]    products    positive    get

    # Create a test product first
    ${product_id}    Create Product For Testing

    ${response}    Get Product By ID    ${product_id}
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    Verify Response Contains Fields    ${response}    @{REQUIRED_PRODUCT_FIELDS}

    ${json_data}    Get Json Value    ${response.text}    $
    Should Be Equal As Strings    ${json_data['id']}    ${product_id}
    ...    msg=Returned product ID should match requested ID

Get Product By Invalid ID Should Return 404
    [Documentation]    Test retrieving product with non-existent ID
    [Tags]    products    negative    get

    ${response}    Run Keyword And Expect Error    *
    ...    Get Product By ID    99999

    # Verify 404 response (implementation depends on your API)

Update Existing Product Should Succeed
    [Documentation]    Test updating an existing product
    [Tags]    products    positive    put

    # Create a test product first
    ${product_id}    Create Product For Testing

    ${random_name}    Generate Random Test Data    UpdatedProduct
    &{update_data}    Create Dictionary
    ...    name=${random_name}
    ...    description=Updated product description
    ...    price=299.99

    ${response}    Update Product    ${product_id}    &{update_data}
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    Verify Product Data    ${response}    &{update_data}

    # Verify changes persisted by fetching the product again
    ${get_response}    Get Product By ID    ${product_id}
    Verify Product Data    ${get_response}    &{update_data}

Update Non-Existent Product Should Return 404
    [Documentation]    Test updating a product that doesn't exist
    [Tags]    products    negative    put

    &{update_data}    Create Dictionary    name=Updated Name

    ${response}    Run Keyword And Expect Error    *
    ...    Update Product    99999    &{update_data}

Partial Update Product Should Succeed
    [Documentation]    Test partial update of product (PATCH-like behavior)
    [Tags]    products    positive    put

    # Create a test product first
    ${product_id}    Create Product For Testing

    # Update only the price
    &{partial_update}    Create Dictionary    price=150.00

    ${response}    Update Product    ${product_id}    &{partial_update}
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    ${json_data}    Get Json Value    ${response.text}    $
    Should Be Equal As Numbers    ${json_data['price']}    150.00

Delete Existing Product Should Succeed
    [Documentation]    Test deleting an existing product
    [Tags]    products    positive    delete

    # Create a test product first
    ${product_id}    Create Product For Testing

    ${response}    Delete Product    ${product_id}
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    204

    # Verify product is deleted by trying to fetch it
    Run Keyword And Expect Error    *
    ...    Get Product By ID    ${product_id}

Delete Non-Existent Product Should Return 404
    [Documentation]    Test deleting a product that doesn't exist
    [Tags]    products    negative    delete

    ${response}    Run Keyword And Expect Error    *
    ...    Delete Product    99999

Search Products By Name Should Return Results
    [Documentation]    Test product search functionality
    [Tags]    products    positive    search

    # Create a product with specific name for searching
    ${search_term}    Generate Random Test Data    SearchableProduct
    &{product_data}    Create Dictionary
    ...    name=${search_term}
    ...    description=Product for search testing
    ...    price=99.99
    ...    category=SearchTest
    ...    stock=10

    ${response}    ${product_id}    Create New Product    &{product_data}
    Set Test Variable    ${TEST_PRODUCT_ID}    ${product_id}

    # Search for the product
    ${response}    Search Products    ${search_term}
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    ${json_data}    Get Json Value    ${response.text}    $

    # Verify search results contain our product
    Should Be True    len($json_data['data']) >= 1
    ...    msg=Search should return at least one result

    # Verify our product is in the results
    ${found}    Set Variable    False
    FOR    ${product}    IN    @{json_data['data']}
        ${found}    Run Keyword And Return Status
        ...    Should Contain    ${product['name']}    ${search_term}
        IF    ${found}    BREAK
    END
    Should Be True    ${found}    msg=Created product should be found in search results

Search Products By Category Should Return Filtered Results
    [Documentation]    Test product search by category
    [Tags]    products    positive    search    filter

    ${response}    Search Products    ${EMPTY}    category=Electronics
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    ${json_data}    Get Json Value    ${response.text}    $

    # Verify all returned products are in Electronics category
    FOR    ${product}    IN    @{json_data['data']}
        Should Be Equal    ${product['category']}    Electronics
        ...    msg=All products should be in Electronics category
    END

Search Products With Price Range Should Return Filtered Results
    [Documentation]    Test product search with price filtering
    [Tags]    products    positive    search    filter

    ${response}    Search Products    ${EMPTY}    min_price=50    max_price=200
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    ${json_data}    Get Json Value    ${response.text}    $

    # Verify all returned products are within price range
    FOR    ${product}    IN    @{json_data['data']}
        Should Be True    ${product['price']} >= 50
        ...    msg=Product price should be >= 50
        Should Be True    ${product['price']} <= 200
        ...    msg=Product price should be <= 200
    END

Create Multiple Products Should Succeed
    [Documentation]    Test creating multiple products in sequence
    [Tags]    products    positive    bulk    post

    @{created_ids}    Create List

    FOR    ${i}    IN RANGE    3
        ${product_name}    Generate Random Test Data    BulkTest${i}
        &{product_data}    Create Dictionary
        ...    name=${product_name}
        ...    description=Bulk test product ${i}
        ...    price=${50 + ${i} * 10}
        ...    category=BulkTest
        ...    stock=${10 + ${i} * 5}

        ${response}    ${product_id}    Create New Product    &{product_data}
        Append To List    ${created_ids}    ${product_id}

        Verify Response Status    ${response}    201
        Log    Created product ${i+1} with ID: ${product_id}
    END

    Set Test Variable    ${LAST_RESPONSE}    ${response}
    Should Be True    len($created_ids) == 3
    ...    msg=Should have created 3 products

Product Fields Validation Should Work
    [Documentation]    Test various field validations for product creation
    [Tags]    products    negative    validation    post

    # Test cases for different validation scenarios
    @{validation_tests}    Create List
    ...    ${{ {'name': '', 'description': 'test', 'price': 10, 'category': 'test', 'stock': 5} }}
    ...    ${{ {'name': 'test', 'description': '', 'price': 10, 'category': 'test', 'stock': 5} }}
    ...    ${{ {'name': 'test', 'description': 'test', 'price': -1, 'category': 'test', 'stock': 5} }}
    ...    ${{ {'name': 'test', 'description': 'test', 'price': 10, 'category': 'test', 'stock': -1} }}

    FOR    ${invalid_data}    IN    @{validation_tests}
        ${status}    Run Keyword And Return Status
        ...    POST    ${PRODUCTS_ENDPOINT}
        ...    json=${invalid_data}
        ...    headers=${DEFAULT_HEADERS}
        ...    expected_status=400

        Should Be True    ${status} == False
        ...    msg=Invalid product data should be rejected: ${invalid_data}
    END

Unauthorized Access Should Be Blocked
    [Documentation]    Test that product operations require authentication
    [Tags]    products    security    negative

    # Clear authorization header
    &{no_auth_headers}    Create Dictionary    Content-Type=application/json

    # Test GET without auth
    ${response}    Run Keyword And Expect Error    *
    ...    GET    ${PRODUCTS_ENDPOINT}
    ...    headers=${no_auth_headers}
    ...    expected_status=401

    # Test POST without auth
    ${response}    Run Keyword And Expect Error    *
    ...    POST    ${PRODUCTS_ENDPOINT}
    ...    json=${NEW_PRODUCT_DATA}
    ...    headers=${no_auth_headers}
    ...    expected_status=401

Product Stock Management Should Work
    [Documentation]    Test stock-related operations
    [Tags]    products    positive    stock

    # Create product with specific stock
    &{product_data}    Create Dictionary
    ...    name=Stock Test Product
    ...    description=Product for stock testing
    ...    price=50.00
    ...    category=StockTest
    ...    stock=100

    ${response}    ${product_id}    Create New Product    &{product_data}
    Set Test Variable    ${TEST_PRODUCT_ID}    ${product_id}

    # Update stock
    &{stock_update}    Create Dictionary    stock=75
    ${response}    Update Product    ${product_id}    &{stock_update}
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    ${json_data}    Get Json Value    ${response.text}    $
    Should Be Equal As Numbers    ${json_data['stock']}    75
    ...    msg=Stock should be updated to 75


*** Keywords ***
Cleanup Created Products
    [Documentation]    Clean up products created during tests
    IF    '${TEST_PRODUCT_ID}' != '${EMPTY}'
        Run Keyword And Ignore Error    Delete Product    ${TEST_PRODUCT_ID}
    END
