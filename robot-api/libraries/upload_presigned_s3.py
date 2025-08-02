import requests


def uploadfile(url, object_name):
    http_response = requests.put(url, data=open(object_name, 'rb').read(), verify=False)
    # print(f'File upload HTTP status code: {http_response.status_code}')
    return http_response

def upload_blob(url, blob):
    http_response = requests.put(url, data=blob, verify=False)
    # print(f'File upload HTTP status code: {http_response.status_code}')
    return http_response

def downloadfile(url):
    http_response =  requests.get(url)
    return http_response