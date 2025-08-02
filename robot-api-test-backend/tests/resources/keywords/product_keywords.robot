*** Settings ***
Resource    common_keywords.robot
Resource    auth_keywords.robot
Resource    ../variables/config.robot
Resource    ../variables/test_data.robot


*** Keywords ***
Get All Products
    [Documentation]    Retrieves all products
    [Arguments]    ${page}=1    ${limit}=10
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Authentication required

    Set Authorization Header    ${AUTH_TOKEN}
    &{params}    Create Dictionary    page=${page}    limit=${limit}

    ${response}    GET    ${PRODUCTS_ENDPOINT}
    ...    headers=${DEFAULT_HEADERS}
    ...    params=${params}
    ...    expected_status=200

    RETURN    ${response}

Get Product By ID
    [Documentation]    Retrieves a specific product by ID
    [Arguments]    ${product_id}
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Authentication required
    Should Not Be Empty    ${product_id}    msg=Product ID is required

    Set Authorization Header    ${AUTH_TOKEN}
    ${url}    Replace String    ${PRODUCT_BY_ID_ENDPOINT}    {id}    ${product_id}

    ${response}    GET    ${url}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=200

    Verify Response Contains Fields    ${response}    @{REQUIRED_PRODUCT_FIELDS}
    RETURN    ${response}

Create New Product
    [Documentation]    Creates a new product
    [Arguments]    &{product_data}
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Authentication required

    Set Authorization Header    ${AUTH_TOKEN}

    # Use provided data or default test data
    IF    ${product_data}
        ${final_product_data}    Set Variable    ${product_data}
    ELSE
        ${final_product_data}    Set Variable    ${NEW_PRODUCT_DATA}
    END

    ${response}    POST    ${PRODUCTS_ENDPOINT}
    ...    json=${final_product_data}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=201

    Verify Response Contains Fields    ${response}    @{REQUIRED_PRODUCT_FIELDS}
    ${json_data}    Get Json Value    ${response.text}    $

    RETURN    ${response}    ${json_data['id']}

Update Product
    [Documentation]    Updates an existing product
    [Arguments]    ${product_id}    &{update_data}
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Authentication required
    Should Not Be Empty    ${product_id}    msg=Product ID is required

    Set Authorization Header    ${AUTH_TOKEN}
    ${url}    Replace String    ${PRODUCT_BY_ID_ENDPOINT}    {id}    ${product_id}

    # Use provided data or default update data
    IF    ${update_data}
        ${final_update_data}    Set Variable    ${update_data}
    ELSE
        ${final_update_data}    Set Variable    ${UPDATE_PRODUCT_DATA}
    END

    ${response}    PUT    ${url}
    ...    json=${final_update_data}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=200

    Verify Response Contains Fields    ${response}    @{REQUIRED_PRODUCT_FIELDS}
    RETURN    ${response}

Delete Product
    [Documentation]    Deletes a product by ID
    [Arguments]    ${product_id}
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Authentication required
    Should Not Be Empty    ${product_id}    msg=Product ID is required

    Set Authorization Header    ${AUTH_TOKEN}
    ${url}    Replace String    ${PRODUCT_BY_ID_ENDPOINT}    {id}    ${product_id}

    ${response}    DELETE    ${url}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=204

    RETURN    ${response}

Search Products
    [Documentation]    Searches products by query parameters
    [Arguments]    ${search_query}    ${category}=${EMPTY}    ${min_price}=${EMPTY}    ${max_price}=${EMPTY}
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Authentication required

    Set Authorization Header    ${AUTH_TOKEN}
    &{params}    Create Dictionary    q=${search_query}

    IF    '${category}' != '${EMPTY}'
        Set To Dictionary    ${params}    category=${category}
    END
    IF    '${min_price}' != '${EMPTY}'
        Set To Dictionary    ${params}    min_price=${min_price}
    END
    IF    '${max_price}' != '${EMPTY}'
        Set To Dictionary    ${params}    max_price=${max_price}
    END

    ${response}    GET    ${PRODUCTS_ENDPOINT}/search
    ...    headers=${DEFAULT_HEADERS}
    ...    params=${params}
    ...    expected_status=200

    RETURN    ${response}

Verify Product Data
    [Documentation]    Verifies product data matches expected values
    [Arguments]    ${response}    &{expected_data}
    ${json_data}    Get Json Value    ${response.text}    $

    FOR    ${key}    ${expected_value}    IN    &{expected_data}
        Should Be Equal    ${json_data['${key}']}    ${expected_value}
        ...    msg=Product ${key} mismatch. Expected: ${expected_value}, Got: ${json_data['${key}']}
    END

Create Product For Testing
    [Documentation]    Creates a product and returns its ID for use in other tests
    ${random_name}    Generate Random Test Data    TestProduct
    &{test_product}    Create Dictionary
    ...    name=${random_name}
    ...    description=Product for automated testing
    ...    price=99.99
    ...    category=Test
    ...    stock=10

    ${response}    ${product_id}    Create New Product    &{test_product}
    Set Test Variable    ${TEST_PRODUCT_ID}    ${product_id}

    RETURN    ${product_id}
