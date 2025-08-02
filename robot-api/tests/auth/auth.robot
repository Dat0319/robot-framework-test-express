# *** Settings ***
# Resource    ../../resources/import.robot

# Suite Setup    Generate master data
# Suite Teardown    Clear data
# Test Timeout    2 minutes

# *** Test Cases ***
# [TFS - 243206][CCEN-507] [Success] Create depot
#    [Tags]    danlv3    medium

# *** Keywords ***
# Generate master data
#    CALL_FLOW Create new system user and login
