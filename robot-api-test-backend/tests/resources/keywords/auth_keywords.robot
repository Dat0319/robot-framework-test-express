*** Settings ***
Resource    common_keywords.robot
Resource    ../variables/config.robot
Resource    ../variables/test_data.robot


*** Keywords ***
Login With Valid Credentials
    [Documentation]    Performs login with valid credentials and stores tokens
    ${response}    POST    ${AUTH_LOGIN_ENDPOINT}
    ...    json=${VALID_LOGIN_DATA}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=200

    Verify Response Status    ${response}    200
    Verify Response Contains Fields    ${response}    @{REQUIRED_LOGIN_FIELDS}

    ${json_data}    Get Json Value    ${response.text}    $
    Set Global Variable    ${AUTH_TOKEN}    ${json_data['token']}
    Set Global Variable    ${REFRESH_TOKEN}    ${json_data['refresh_token']}

    Log    Successfully logged in and stored tokens
    RETURN    ${response}

Login With Invalid Credentials
    [Documentation]    Attempts login with invalid credentials
    [Arguments]    ${username}    ${password}    ${expected_status}=401
    &{login_data}    Create Dictionary    username=${username}    password=${password}

    ${response}    POST    ${AUTH_LOGIN_ENDPOINT}
    ...    json=${login_data}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=${expected_status}

    RETURN    ${response}

Refresh Authentication Token
    [Documentation]    Refreshes the authentication token
    Should Not Be Empty    ${REFRESH_TOKEN}    msg=Refresh token is required

    &{refresh_data}    Create Dictionary    refresh_token=${REFRESH_TOKEN}
    ${response}    POST    ${AUTH_REFRESH_ENDPOINT}
    ...    json=${refresh_data}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=200

    Verify Response Contains Fields    ${response}    token
    ${json_data}    Get Json Value    ${response.text}    $
    Set Global Variable    ${AUTH_TOKEN}    ${json_data['token']}

    RETURN    ${response}

Logout User
    [Documentation]    Logs out the current user
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Auth token is required for logout

    Set Authorization Header    ${AUTH_TOKEN}
    ${response}    POST    ${AUTH_LOGOUT_ENDPOINT}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=200

    # Clear tokens after successful logout
    Set Global Variable    ${AUTH_TOKEN}    ${EMPTY}
    Set Global Variable    ${REFRESH_TOKEN}    ${EMPTY}

    RETURN    ${response}

Verify Token Is Valid
    [Documentation]    Verifies that the current token is valid by making a test request
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Auth token is required

    Set Authorization Header    ${AUTH_TOKEN}
    ${response}    GET    ${PRODUCTS_ENDPOINT}
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=200

    Log    Token validation successful
    RETURN    ${response}

Get Current User Info
    [Documentation]    Gets current user information using auth token
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Auth token is required

    Set Authorization Header    ${AUTH_TOKEN}
    ${response}    GET    ${FULL_API_URL}/auth/me
    ...    headers=${DEFAULT_HEADERS}
    ...    expected_status=200

    RETURN    ${response}
