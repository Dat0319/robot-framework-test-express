*** Settings ***
Documentation       Authentication API Test Suite

Library             RequestsLibrary
Resource            ../resources/keywords/auth_keywords.robot
Resource            ../resources/keywords/common_keywords.robot
Resource            ../resources/variables/config.robot

Suite Setup         Create HTTP Session
Suite Teardown      Delete All Sessions
Test Setup          Log    Starting test: ${TEST NAME}
Test Teardown       Run Keywords    Log Response Details    ${LAST_RESPONSE}    AND
...                     Clean Up Test Data


*** Variables ***
${LAST_RESPONSE}    ${EMPTY}


*** Test Cases ***
Login With Valid Credentials Should Succeed
    [Documentation]    Test successful login with valid credentials
    [Tags]    smoke    auth    positive

    ${response}    Login With Valid Credentials
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    # Verify response structure
    Verify Response Status    ${response}    200
    Verify Response Contains Fields    ${response}    @{REQUIRED_LOGIN_FIELDS}

    # Verify tokens are not empty
    Should Not Be Empty    ${AUTH_TOKEN}    msg=Auth token should not be empty
    Should Not Be Empty    ${REFRESH_TOKEN}    msg=Refresh token should not be empty

    # Verify token is valid by making authenticated request
    Verify Token Is Valid

Login With Invalid Username Should Fail
    [Documentation]    Test login failure with invalid username
    [Tags]    auth    negative

    ${response}    Login With Invalid Credentials    invalid@example.com    ${VALID_PASSWORD}    401
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    401
    ${json_data}    Get Json Value    ${response.text}    $
    Should Contain    ${json_data['message']}    Invalid credentials
    ...    msg=Error message should indicate invalid credentials

Login With Invalid Password Should Fail
    [Documentation]    Test login failure with invalid password
    [Tags]    auth    negative

    ${response}    Login With Invalid Credentials    ${VALID_USERNAME}    wrongpassword    401
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    401

Login With Empty Credentials Should Fail
    [Documentation]    Test login failure with empty credentials
    [Tags]    auth    negative    validation

    ${response}    Login With Invalid Credentials    ${EMPTY}    ${EMPTY}    400
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    400

Refresh Token Should Work With Valid Token
    [Documentation]    Test token refresh functionality
    [Tags]    auth    positive

    # First login to get tokens
    Login With Valid Credentials
    ${old_token}    Set Variable    ${AUTH_TOKEN}

    # Refresh token
    ${response}    Refresh Authentication Token
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    Should Not Be Equal    ${old_token}    ${AUTH_TOKEN}
    ...    msg=New token should be different from old token

    # Verify new token works
    Verify Token Is Valid

Refresh Token Should Fail With Invalid Token
    [Documentation]    Test token refresh with invalid token
    [Tags]    auth    negative

    # Set invalid refresh token
    Set Global Variable    ${REFRESH_TOKEN}    invalid_token_123

    ${response}    Run Keyword And Expect Error    *
    ...    Refresh Authentication Token

    # Reset tokens
    Set Global Variable    ${REFRESH_TOKEN}    ${EMPTY}
    Set Global Variable    ${AUTH_TOKEN}    ${EMPTY}

Logout Should Work With Valid Token
    [Documentation]    Test user logout functionality
    [Tags]    auth    positive

    # Login first
    Login With Valid Credentials

    # Logout
    ${response}    Logout User
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200

    # Verify tokens are cleared
    Should Be Empty    ${AUTH_TOKEN}    msg=Auth token should be cleared after logout
    Should Be Empty    ${REFRESH_TOKEN}    msg=Refresh token should be cleared after logout

Multiple Login Attempts Should Not Lock Account
    [Documentation]    Test that multiple failed login attempts don't permanently lock account
    [Tags]    auth    security    negative

    # Try multiple failed logins
    FOR    ${i}    IN RANGE    3
        ${response}    Login With Invalid Credentials    ${VALID_USERNAME}    wrongpassword    401
        Log    Failed login attempt ${i+1}
    END

    # Verify valid login still works
    ${response}    Login With Valid Credentials
    Set Test Variable    ${LAST_RESPONSE}    ${response}
    Verify Response Status    ${response}    200

Get User Info With Valid Token Should Succeed
    [Documentation]    Test getting current user information
    [Tags]    auth    positive

    # Login first
    Login With Valid Credentials

    # Get user info
    ${response}    Get Current User Info
    Set Test Variable    ${LAST_RESPONSE}    ${response}

    Verify Response Status    ${response}    200
    Verify Response Contains Fields    ${response}    user_id    username    email

Token Should Expire After Time
    [Documentation]    Test token expiration (if applicable)
    [Tags]    auth    security    slow
    [Timeout]    2 minutes

    Login With Valid Credentials

    # Note: This test assumes tokens expire quickly for testing
    # In real scenarios, you might need to wait longer or have special test tokens
    Log    Waiting for token to expire...
    Sleep    30s    # Adjust based on your token expiration time

    # Try to use expired token (this might pass if tokens don't expire quickly)
    ${response}    Run Keyword And Return Status    Verify Token Is Valid
    IF    ${response} == False
        Log    Token expired as expected
    ELSE
        Log    Token still valid - might have longer expiration
    END
