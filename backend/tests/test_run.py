import requests
import json

#The URL here is the local address where your Flask is running and the API path
url = "http://127.0.0.1:5000/trigger"

print("🔥 Requesting Agent to start working...")

try:
    # Send a POST request to simulate triggering
    response = requests.post(url)

    # Print status code (200 indicates success)
    print(f"Agent reply status code: {response.status_code}")

    # Print the JSON data returned by the Agent
    if response.status_code == 200:
        print("Agent reply content:")
        print(json.dumps(response.json(), indent=4, ensure_ascii=False))
    else:
        print("❌ Request error:", response.text)

except Exception as e:
    print(f"❌ Unable to connect to the server: {e}")
    print("Please check：\n1. Is app.py running?\n2. Is the address port correct?")