- Pip and Python verion:
  pip 20.3.4 from /usr/lib/python3/dist-packages/pip (python 3.9)
- Library version:
  requirements.txt

Run local:
./run_test_local

Build new image
docker image build -t dockerhub.vfip.io:5000/robot-test-full-lib:1.6 .
docker push dockerhub.vfip.io:5000/robot-test-full-lib:1.6
