import os
import django
import time

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'rpg_backend.settings')
django.setup()

from world_engine.memory_service import MemoryService

def test_memory():
    print("🧠 Initializing Memory Service...")
    memory = MemoryService()
    
    campaign_id = "test_campaign_123"
    
    # 1. Store a memory
    fact = " The player found a golden key under the rug in the tavern."
    print(f"📥 Storing fact: '{fact}'")
    memory.store_memory(campaign_id, fact, metadata={"type": "test"})
    
    # Allow some time for indexing (local Chroma is usually instant, but good practice)
    time.sleep(1)
    
    # 2. Retrieve related memory
    query = "Where is the key?"
    print(f"🔎 Querying: '{query}'")
    results = memory.retrieve_context(campaign_id, query)
    
    print("\n📋 Results Found:")
    for res in results:
        print(f" - {res}")
        
    if any("golden key" in r for r in results):
        print("\n✅ Memory Test Passed!")
    else:
        print("\n❌ Memory Test Failed - Fact not found.")

if __name__ == "__main__":
    test_memory()
