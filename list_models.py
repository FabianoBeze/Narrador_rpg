import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("OPENROUTER_API_KEY")

url = "https://openrouter.ai/api/v1/models"

headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json"
}

print("Fetching models...")
try:
    response = requests.get(url, headers=headers, timeout=10)
    if response.status_code == 200:
        data = response.json()
        with open("available_models.txt", "w", encoding="utf-8") as f:
            f.write(f"Found {len(data['data'])} models.\n\nAvailable FREE models:\n")
            for model in data['data']:
                mid = model['id']
                # formatting check, looking for 'free' in ID or pricing
                cost = model.get('pricing', {}).get('prompt')
                if 'free' in mid.lower() or cost == '0':
                     f.write(f"- {mid}\n")
        print("Models saved to available_models.txt")
    else:
        print(f"Error {response.status_code}: {response.text}")

except Exception as e:
    print(f"Connection Error: {e}")
