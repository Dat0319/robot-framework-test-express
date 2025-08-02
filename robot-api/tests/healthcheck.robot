*** Settings ***
Library           RequestsLibrary
Resource          ../resources/variables.robot

*** Test Cases ***
Check Health Endpoint
    Create Session    api    ${BASE_URL}
    ${response}=      Get Request    api    /health
    Should Be Equal As Strings    ${response.status_code}    200
