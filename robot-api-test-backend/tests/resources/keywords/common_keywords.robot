*** Settings ***
Library     RequestsLibrary
Library     Collections
Library     JSONLibrary
Library     DateTime


*** Keywords ***
Create HTTP Session
    [Documentation]    Creates a new HTTP session for API testing
    [Arguments]    ${alias}=api    ${base_url}=${BASE_URL}
    Create Session    ${alias}    ${base_url}    verify=False

Set Authorization Header
    [Documentation]    Sets the Authorization header with Bearer token
    [Arguments]    ${token}
    &{auth_headers}    Create Dictionary    Authorization=Bearer ${token}
    Set To Dictionary    ${DEFAULT_HEADERS}    &{auth_headers}

Verify Response Status
    [Documentation]    Verifies the response status code
    [Arguments]    ${response}    ${expected_status}=200
    Should Be Equal As Strings    ${response.status_code}    ${expected_status}
    ...    msg=Expected status ${expected_status} but got ${response.status_code}

Verify Response Contains Fields
    [Documentation]    Verifies that response JSON contains required fields
    [Arguments]    ${response}    @{required_fields}
    ${json_data}    Get Json Value    ${response.text}    $
    FOR    ${field}    IN    @{required_fields}
        Dictionary Should Contain Key    ${json_data}    ${field}
        ...    msg=Response missing required field: ${field}
    END

Log Response Details
    [Documentation]    Logs response details for debugging
    [Arguments]    ${response}
    Log    Status Code: ${response.status_code}
    Log    Headers: ${response.headers}
    Log    Response Body: ${response.text}

Wait For Response
    [Documentation]    Makes request with retry logic
    [Arguments]    ${method}    ${url}    ${expected_status}=200    ${timeout}=${DEFAULT_TIMEOUT}    &{kwargs}
    ${response}    Wait Until Keyword Succeeds    ${timeout}    5s
    ...    Make Request And Verify Status    ${method}    ${url}    ${expected_status}    &{kwargs}
    RETURN    ${response}

Make Request And Verify Status
    [Documentation]    Makes HTTP request and verifies status
    [Arguments]    ${method}    ${url}    ${expected_status}=200    &{kwargs}
    ${response}    Run Keyword    ${method}    ${url}    &{kwargs}
    Verify Response Status    ${response}    ${expected_status}
    RETURN    ${response}

Generate Random Test Data
    [Documentation]    Generates random test data
    [Arguments]    ${prefix}=test
    ${timestamp}    Get Current Date    result_format=%Y%m%d_%H%M%S
    ${random_suffix}    Evaluate    str(__import__('random').randint(1000, 9999))
    ${test_data}    Set Variable    ${prefix}_${timestamp}_${random_suffix}
    RETURN    ${test_data}

Clean Up Test Data
    [Documentation]    Placeholder for cleaning up test data after tests
    Log    Cleaning up test data...
