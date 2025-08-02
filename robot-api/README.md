* Link bai học

https://www.youtube.com/watch?v=8h5knh2jLCA&list=PLhW3qG5bs-L9l2I8K8dEhw6HXy-Z-33w3
* Tạo môi trường độc lập, hạn chế xung đột version: 
```
Tạo: virtualenv .venv
Sử dụng: source .venv/bin/activate
Thoát: deactivate
```
* Cai dat va xy ly loi pip va pip 3

    - Cần cài wxpython trước khi cài RIDE
```
pip3 -m pip
python -m pip
pip3 --version
python3.8 -m pip --version
python3.8 -m pip
pip install --user --upgrade pip
pip3 install --user --upgrade pip
sudo apt-get install python-wxgtk2.8
sudo apt-get install python-wxversion
sudo apt install libcanberra-gtk-module libcanberra-gtk3-module


sudo pip3 install wxpython
Hoặc: pip install -U -f https://extras.wxpython.org/wxPython4/extras/linux/gtk3/ubuntu-18.04 wxPython
sudo apt-get install python3-wxgtk4.0 python3-wxgtk-webview4.0 python3-wxgtk-media4.0
````
cai ban moi nhat RIDE:
```
sudo pip3 install -U https://github.com/robotframework/RIDE/archive/master.zip

Hoặc: pip install --upgrade robotframework-ride==1.7.4
```

* keyword 
Log To Console

Để dùng biến môi trường (hệ điều hành) thì dùng kí tự : %{tên biến}

* Biến từ điển
Biến từ điển khai dạng: @{variable} username=tienmh1
Khi sử dụng dùng theo cú pháp: &{variable}[username]

*Chạy Ride GUI: gõ ride.py

*Muốn có kết quả trả về khi HTTP_STATUS <> 200 thì  bổ sung thêm "expected_status=any"

```
  - Không có "expected_status=any" sẽ trả về exception không nhận dc response trong test case:
    
    CALL_API enable charging station
    [Arguments]     ${access_token}     ${data}
    ${header}               create dictionary
    ...     client_id=${web_client_id}
    ...     client_secret=${web_client_secret}
    ...     content-type=application/json
    ...     Authorization=Bearer ${access_token}
    
        create session          api     ${protocol}://${host}:${port}     disable_warnings=1
        ${response}             PUT On Session
            ...     alias=api
            ...     url=${context_root}/charging-station-car/v${api_version}/admin/enable
            ...     headers=${header}
            ...     data=${data}
        [Return]    ${response}
   Result: HTTPError: 400 Client Error:  for url: http://dev4.ecar-server.io:8292/api-gateway/charging-station-car/v1.0/admin/enable
  
  - Có "expected_status=any" nhận dc response trong test case như bình thường khi response.status_code <> 200:
    CALL_API enable charging station
    [Arguments]     ${access_token}     ${data}
    ${header}               create dictionary
        ...     client_id=${web_client_id}
        ...     client_secret=${web_client_secret}
        ...     content-type=application/json
        ...     Authorization=Bearer ${access_token}

    create session          api     ${protocol}://${host}:${port}     disable_warnings=1
    ${response}             PUT On Session
        ...     alias=api
        ...     url=${context_root}/charging-station-car/v${api_version}/admin/enable
        ...     headers=${header}
        ...     data=${data}
        ...     expected_status=any
    [Return]    ${response}
* Hướng dẫn chạy file SessionEmsp.robot
chỉnh file hosts và bật các service tương ứng ở local:

127.0.0.1 ecar-simulator.vfip-server.io
127.0.0.1 ecar-charging-station-car
127.0.0.1 ecar-roaming-gateway
127.0.0.1 ecar-hub
127.0.0.1 ecar-api-gateway
127.0.0.1 ecar-ops-service
127.0.0.1 ecar-ca-server
127.0.0.1 ccar-charging

- chuyển cấu hình trong file application_config.yaml sang cấu hình bên dưới
# config test simulator
host_s: ecar-simulator.vfip-server.io
port_s: 9080
context_path: /car/stations
# config hub endpoint
host_hub: ecar-hub
port_hub: 8330
context_hub: ocpi

- Bật emsp local, hướng dẫn trong thư mục của emsp_backend
- Chạy lệnh robot SessionEmsp.robot