FROM ubuntu:20.04

ENV TZ=Asia/Ho_Chi_Minh
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

RUN mkdir -p /robot/
COPY ../requirements.txt /robot/requirements.txt

WORKDIR /robot

RUN apt-get update -y && apt -y install wget unzip python3-pip
RUN apt -y install curl

COPY cicd/google-chrome-stable_94.0.4606.54_amd64.deb google-chrome-stable_94.0.4606.54_amd64.deb
RUN apt install ./google-chrome-stable_94.0.4606.54_amd64.deb -y

COPY cicd/chromedriver_94.0.4606.41_linux64.zip chromedriver_94.0.4606.41_linux64.zip
RUN unzip chromedriver_94.0.4606.41_linux64.zip
RUN mv chromedriver /usr/bin/chromedriver

RUN pip3 --version
RUN pip3 install -r requirements.txt