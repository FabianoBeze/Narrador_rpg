import re

def test_inventory_logic():
    narrator_response = "Você encontra uma espada brilhante. [ADD: Espada Brilhante] E você bebe a poção. [REMOVE: Poção de Cura]"
    inventory = ["Poção de Cura", "Adaga"]
    
    print(f"Initial Inventory: {inventory}")
    print(f"Response: {narrator_response}")

    # Handle additions
    adds = re.findall(r'\[ADD: (.*?)\]', narrator_response)
    for item in adds:
        print(f"Adding: {item}")
        inventory.append(item)
    
    # Handle removals
    removes = re.findall(r'\[REMOVE: (.*?)\]', narrator_response)
    for item in removes:
        if item in inventory:
            print(f"Removing: {item}")
            inventory.remove(item)
            
    clean_response = re.sub(r'\[(ADD|REMOVE): .*?\]', '', narrator_response).strip()
    
    print(f"Final Inventory: {inventory}")
    print(f"Clean Response: '{clean_response}'")
    
    expected_inventory = ["Adaga", "Espada Brilhante"]
    if inventory == expected_inventory:
        print("TEST PASSED")
    else:
        print("TEST FAILED")

if __name__ == "__main__":
    test_inventory_logic()
