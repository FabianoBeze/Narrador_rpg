import os
import sys
import django
from django.conf import settings

# Setup Django standalone
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'rpg_backend.settings')
django.setup()

print("1. Testing Imports...")
try:
    print("   Importing ai_service...")
    from world_engine.ai_service import NarratorAI
    print("   ✅ ai_service imported.")
except Exception as e:
    print(f"   ❌ Failed to import ai_service: {e}")

try:
    print("   Importing memory_service...")
    from world_engine.memory_service import MemoryService
    print("   ✅ memory_service imported.")
except Exception as e:
    print(f"   ❌ Failed to import memory_service: {e}")
    print("   Detailed info: This is likely due to 'chromadb' requiring a newer sqlite3.")

print("\n2. Testing Request (if imports worked)...")
# ... existing request code ...
import requests
BASE_URL = "http://localhost:8000/api/campaigns/"
try:
    response = requests.post(BASE_URL, json={"title": "Test Campaign", "description": "Diagnostics"})
    if response.status_code >= 400:
        print(f"   ❌ API Error: {response.status_code} - {response.text[:200]}")
    else:
        print(f"   ✅ API Success: Campaign Created")
except Exception as e:
        print(f"   ❌ Connection Error: {e}")
