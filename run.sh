#!/bin/bash

# Auto-detect IP on Mac/Linux
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    networkIP=$(ipconfig getifaddr en0 || ipconfig getifaddr en1)
else
    # Linux
    networkIP=$(hostname -I | awk '{print $1}')
fi

if [ -z "$networkIP" ]; then
    echo "❌ Could not auto-detect local IP. Defaulting to 127.0.0.1"
    networkIP="127.0.0.1"
fi

echo "🚀 Local IP Detected: $networkIP"
echo "🐳 Starting Docker Stack..."

# Run docker-compose with the detected IP
HOST_IP=$networkIP docker-compose up --build
