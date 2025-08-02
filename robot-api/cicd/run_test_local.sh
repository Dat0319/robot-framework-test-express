#!/bin/bash

echo "Enter absolute path of robot code, example: /home/quanbh2/Projects/ecar-functional-test/robot"
echo -n "Path code: "
read path_code
echo "You entered: $path_code"

echo "Enter path of testcase from root, example: Testcase/ECarCharger/ChangeAvailability.robot"
echo -n "Path testcase: "
read path_testcase
echo "You entered: $path_testcase"

docker run --rm --name robot-test --net=host -v $path_code:/robot dockerhub.vfip.io:5000/robot-test-full-lib:1.7 robot $path_testcase