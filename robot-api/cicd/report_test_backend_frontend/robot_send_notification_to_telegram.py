import json
from urllib import parse
from datetime import date

import requests
from bs4 import BeautifulSoup
from idna import unicode
from requests.auth import HTTPBasicAuth

with open('jenkins_jmeter_config.json', 'r') as config_read:
    config = json.loads(config_read.read())


def send_telegram_message(message):
    url = 'https://api.telegram.org/bot%s/sendMessage' % config['telegram_token']
    send_message = message[:4093] + '...' if len(message) > 4096 else message
    data = parse.urlencode({'chat_id': config['telegram_chat_id'], 'text': send_message, 'parse_mode': 'markdown'})
    # Send the SNS message (notification) to Telegram
    response = requests.get(url, data.encode('utf-8'))
    if response.status_code != 200:
        print(response.text)
    else:
        print("Sent: " + message)


def send_telegram(test_results):
    if test_results is not None:
        summary_message = '*Robot Framework Test Results*\n'
        summary_message = summary_message + '\n*Executed*: ' + test_results['executed'] + '\n*Duration*: ' + \
                          test_results['duration'] + '\n*Status*: ' + test_results['status']
        # print(summary_message)
        send_telegram_message(summary_message)

    error_message = '*Failed Test Cases*\n\n'
    if test_results['error'] is not None:
        count = 1
        for error in test_results['error']:
            error_message = error_message + str(count) + '. ' + error + '\n\n'
            count = count + 1
        # print(error_message)
        send_telegram_message(error_message)


def get_robot_info():
    job_name = config['robot_job_name']

    job_info_url = f"{config['jenkins_url']}/job/{job_name}/api/json"
    job = json.loads(
        requests.get(job_info_url, auth=HTTPBasicAuth(config['jenkins_user_name'], config['jenkins_password'])).text)

    last_build_number = job['lastBuild']['number']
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
    print(page)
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


send_telegram(get_robot_info())
