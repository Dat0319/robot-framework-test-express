import json
import pymsteams
from urllib import parse
from datetime import date
import sys

import requests
from bs4 import BeautifulSoup
# from idna import unicode
from requests.auth import HTTPBasicAuth

import pymsteams

with open('jenkins_jmeter_config.json', 'r') as config_read:
    config = json.loads(config_read.read())


def send_msteam(message):
    print("Starting send webhook to MS:")
    web_hook_teams = config['web_hook_teams']
    print(web_hook_teams)
    print("-------- Message ----------")
    print(message)
    print("------------------")
    
    myTeamsMessage = pymsteams.connectorcard(web_hook_teams)
    myTeamsMessage.text(message)
    myTeamsMessage.send()
    print("Finished send webhook to MS")


def send_result_build(test_results, last_build_number):
    if test_results is not None:
        summary_message = '<b> [CPO-DEV] Pabot Test Results</b>'
        summary_message = summary_message + '<br> <b>Executed</b>: ' + test_results['executed'] + '<br> <b>Duration</b>: ' + \
                          test_results['duration'] + '<br> <b>Status</b>: ' + test_results['status']
        # print(summary_message)

        if test_results['error'] is not None:
                error_message = '<b> List Failed Test Cases:</b> <br>'
                count = 1
                for error in test_results['error']:
                    error_message = error_message + str(count) + '. ' + error + '<br>'
                    count = count + 1
                # print(error_message)

                job_report_url = f"{config['jenkins_url']}/view/cpo-testcase/job/{config['robot_job_name']}/{last_build_number}/robot/report/log.html"

                job_report_url = "<br> <a href='"+ job_report_url +"'>Testcase Log</a>"

                print(job_report_url)

                error_message = error_message + job_report_url
                summary_message = summary_message + ' <br> ' + error_message

        send_msteam(summary_message)


def get_last_build_number():
    job_name = config['robot_job_name']

    job_info_url = f"{config['jenkins_url']}/job/{job_name}/api/json"

    job_info_response = requests.get(job_info_url, auth=HTTPBasicAuth(config['jenkins_user_name'], config['jenkins_password'])).text

    print(job_info_response)

    job = json.loads(job_info_response)

    last_build_number = job['lastBuild']['number']

    return last_build_number


def get_robot_info(last_build_number):
    job_name = config['robot_job_name']
#
#     job_info_url = f"{config['jenkins_url']}/job/{job_name}/api/json"
#
#     job_info_response = requests.get(job_info_url, auth=HTTPBasicAuth(config['jenkins_user_name'], config['jenkins_password'])).text
#
#     print(job_info_response)
#
#     job = json.loads(job_info_response)
#
#     last_build_number = job['lastBuild']['number']

    print("Report from build #%s" % str(last_build_number))

    test_results = []

    robot_url = f"{config['jenkins_url']}/job/{job_name}/{last_build_number}/robot/"
    print(robot_url)
    response = requests.get(robot_url, auth=HTTPBasicAuth(config['jenkins_user_name'], config['jenkins_password']))

    if response.status_code != 200:
        print('Job %s has no Robot' % job_name)
        print(response.text)
        return

    page = BeautifulSoup(response.text, 'html.parser')
#     print(page)
    table_title = page.find('h1')
    table_title_text = table_title.text
    test_result = {
        'name': table_title_text,
        'executed': '',
        'duration': '',
        'status': '',
        'error_percentage': '',
        'error': []
    }
    table = table_title.find_next('table')
    trs = table.find_all('tr')
    for tr in trs:
        header = tr.find('th').text
        if header == 'Executed:':
            test_result['executed'] = tr.find('td').text
        if header == 'Duration:':
            test_result['duration'] = tr.find('td').text
        if header == 'Status:':
            test_result['status'] = tr.find('td').text

    table_error = page.find('h2').find_next('table')
    trs_error = table_error.find_all('tr')
    for tr_error in trs_error:
        td_error = tr_error.find('td')
        if td_error is not None:
            a_error = td_error.find('a')
            if a_error is not None:
                if (hasattr(a_error, 'nextSibling') and hasattr(a_error.nextSibling, 'attrs')):
                    error_case = a_error.nextSibling.attrs['id']
                    test_result['error'].append(error_case)
    return test_result


last_build_number = get_last_build_number()
test_results      = get_robot_info(last_build_number)
send_result_build(test_results, last_build_number)
