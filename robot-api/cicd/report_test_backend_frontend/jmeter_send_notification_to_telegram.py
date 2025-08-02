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
    tests_has_error = []
    for error_test in test_results:
        if len(error_test['error']) > 0:
            tests_has_error.append(error_test)

    summary_message = '*Summary of Jmeter result*\n'
    if len(tests_has_error) > 0:

        for error_test in tests_has_error:
            test_case_text = 'test cases' if len(error_test['error']) > 1 else 'test case'
            summary_message = summary_message + f"- {error_test['name']}: {len(error_test['error'])} failed {test_case_text}, error percentage: {error_test['error_percentage']}\n"
        send_telegram_message(summary_message)

    else:
        send_telegram_message(summary_message + get_covid_info())

    for error_test in tests_has_error:
        message = f"*Detail of {error_test['name']}*\n"
        test_cases = []
        for test_case in error_test['error']:
            test_case = test_case.replace('_', '\\_')
            test_cases.append("- " + test_case)
        test_case_text = 'test cases' if len(error_test['error']) > 1 else 'test case'
        message = message + '_Error percentage: _*%s - %s*_ failed %s_\n' % (
            error_test['error_percentage'], len(error_test['error']), test_case_text)
        message = message + '\n'.join(test_cases)
        send_telegram_message(message)


def get_jmeter_info():
    job_name = config['test_job_name']

    job_info_url = f"{config['jenkins_url']}/job/{job_name}/api/json"
    job = json.loads(requests.get(job_info_url, auth=HTTPBasicAuth(config['jenkins_user_name'], config['jenkins_password'])).text)

    last_build_number = job['lastBuild']['number']
    print("Report from build #%s" % str(last_build_number))
    
    test_results = []

    performance_url = f"{config['jenkins_url']}/job/{job_name}/{last_build_number}/performance/"
    print(performance_url)
    response = requests.get(performance_url, auth=HTTPBasicAuth(config['jenkins_user_name'], config['jenkins_password']))

    if response.status_code != 200:
        print('Job %s has no Jmeter' % job_name)
        print(response.text)
        return

    page = BeautifulSoup(response.text, 'html.parser')
    tables_titles = page.find_all('h2')
    for table_title in tables_titles:
        table_title_text = table_title.text
        test_result = {
            'name': table_title_text[table_title_text.find(': ') + 2:table_title_text.rfind('_result_')],
            'error_percentage': '',
            'error': []
        }
        table = table_title.find_next('table')
        trs = table.find_all('tr', class_=True)
        for tr in trs:
            test_case_name = tr.find('a').text if tr.find('a') is not None else None
            if test_case_name is None:
                test_result['error_percentage'] = unicode(tr.find_all('td')[8].contents[0]).strip().replace(' ', '')
                continue
            if 'red' in tr['class']:
                test_result['error'].append(test_case_name)
        test_results.append(test_result)

    return test_results

def get_covid_info():

    today = date.today()
    today_formatted = today.strftime("%d/%m/%Y")

    ncovi_news = f"== All testcases are success ==\n"
    ncovi_news = ncovi_news + f"* VietNam Ncovi news {today_formatted} from ncov.moh.gov.vn*\n"

    performance_url = f"http://ncov.moh.gov.vn/"
    print(performance_url)
    response = requests.get(performance_url, verify=False)

    if response.status_code != 200:
        print(response.status_code)
        print(response.text)
        ncovi_news = ncovi_news + 'cannot connect to ncov.moh.gov.vn \n'
        return ncovi_news

    page = BeautifulSoup(response.text, 'html.parser')
    vn_covid_title =  page.find("span", {"class": "box-vn"})

    vn_covid_confirm_number = vn_covid_title.find_next("span")
    vn_covid_fixing_number = vn_covid_confirm_number.find_next("span")
    vn_covid_recovered_number = vn_covid_fixing_number.find_next("span")
    vn_covid_deaths_number = vn_covid_recovered_number.find_next("span")

    ncovi_news = ncovi_news + f"Confirmed: {vn_covid_confirm_number.text} \n"
    ncovi_news = ncovi_news + f"Recovered: {vn_covid_recovered_number.text} \n"
    ncovi_news = ncovi_news + f"Deaths: {vn_covid_deaths_number.text} \n"

    return ncovi_news


send_telegram(get_jmeter_info())


