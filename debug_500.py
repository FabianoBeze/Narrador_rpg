import requests
import os

BASE_URL = "http://localhost:8000/api/campaigns/"

def debug_request():
    print("Starting Deep Debug...")
    
    # 1. Create Campaign
    try:
        print("Creating campaign...")
        resp = requests.post(BASE_URL, json={"title": "Debug Camp", "description": "Testing 500"})
        if resp.status_code != 201:
            print(f"Failed to create campaign. Status: {resp.status_code}")
            print(resp.text[:500])
            return
        
        camp_id = resp.json()['id']
        print(f"Campaign ID: {camp_id}")
        
        # 2. Send Interaction
        print("Sending interaction...")
        url = f"{BASE_URL}{camp_id}/add_interaction/"
        resp = requests.post(url, json={"input": "Hello Narrator"})
        
        print(f"Interaction Status: {resp.status_code}")
        
        if resp.status_code == 500:
            print("Captured 500 Error. Saving to error_trace.html...")
            with open("error_trace.html", "w", encoding="utf-8") as f:
                f.write(resp.text)
            print("Error saved.")
        else:
            print("Response:", resp.text[:200])
            
    except Exception as e:
        print(f"Exception during debug: {e}")

if __name__ == "__main__":
    debug_request()
