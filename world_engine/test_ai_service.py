import os
import django
from unittest.mock import MagicMock, patch

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'rpg_backend.settings')
django.setup()

from world_engine.ai_service import NarratorAI

@patch('requests.post')
def test_narrator_ai(mock_post):
    # Mock response from OpenRouter
    mock_response = MagicMock()
    mock_response.json.return_value = {
        'choices': [{'message': {'content': 'The dragon roars!'}}]
    }
    mock_response.raise_for_status.return_value = None
    mock_post.return_value = mock_response

    narrator = NarratorAI()
    # Mocking API key to bypass check
    narrator.api_key = "sk-mock-key" 
    
    response = narrator.generate_narrative("You are in a dungeon.", "I draw my sword.")
    
    print(f"Narrator Response: {response}")
    
    if response == 'The dragon roars!':
        print("✅ NarratorAI Test Passed (Mocked)")
    else:
        print("❌ NarratorAI Test Failed")

if __name__ == "__main__":
    test_narrator_ai()
