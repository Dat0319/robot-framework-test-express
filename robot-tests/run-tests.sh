#!/bin/bash

# Run Node.js server (in background)
echo "Starting API server..."
npm start &

# Wait for server to be up (adjust port and delay if needed)
sleep 5

# Run Robot Framework tests
echo "Running Robot tests..."
robot robot-tests/tests

# Kill the Node process started earlier
kill $!
