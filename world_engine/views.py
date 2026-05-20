from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated # Importar IsAuthenticated
from .models import Campaign, Character, Interaction
from .serializers import CampaignSerializer, CharacterSerializer, InteractionSerializer
from .ai_service import NarratorAI
from django.contrib.auth.models import User
import re
from .memory_service import MemoryService

class CampaignViewSet(viewsets.ModelViewSet):
    serializer_class = CampaignSerializer
    permission_classes = [IsAuthenticated] # Adicionar esta linha

    def get_queryset(self):
        # Ensure players only see their own campaigns
        if self.request.user.is_authenticated:
            return Campaign.objects.filter(player=self.request.user)
        # For guest mode/dev, allow access to all (or filter by guest user if preferred)
        return Campaign.objects.all()

    def perform_create(self, serializer):
        # Automatically assign the logged-in user as the player
        if self.request.user.is_authenticated:
            serializer.save(player=self.request.user)
        else:
            # Fallback for dev/testing without auth (Not recommended for prod)
            # Try to get or create a default user
            user, _ = User.objects.get_or_create(username='guest')
            serializer.save(player=user)

    @action(detail=True, methods=['post'])
    def add_interaction(self, request, pk=None):
        campaign = self.get_object()
        player_input = request.data.get('input')
        
        # 1. Get Conversation History
        # Explicitly filter by campaign to avoid any cross-contamination
        history = Interaction.objects.filter(campaign_id=campaign.id).order_by('turn_number')
        
        # 2. Call AI Service
        narrator = NarratorAI()
        narrator_response = narrator.generate_narrative(
            campaign_context=campaign.current_context or campaign.description or "Uma nova aventura começa.",
            player_input=player_input,
            history=history,
            campaign_id=campaign.id,
            system=campaign.system
        )
        
        # 3. Parse Inventory Tags
        updated_inventory = False
        
        # Current inventory
        inventory = campaign.character.inventory if campaign.character.inventory else []
        
        # Handle additions
        adds = re.findall(r'\[ADD:\s*(.*?)\]', narrator_response, re.IGNORECASE)
        for item in adds:
            inventory.append(item)
            updated_inventory = True
        
        # Handle removals
        removes = re.findall(r'\[REMOVE:\s*(.*?)\]', narrator_response, re.IGNORECASE)
        for item in removes:
            if item in inventory:
                inventory.remove(item)
                updated_inventory = True
        
        # Handle Scene Descriptions
        scene_description = None
        scene_match = re.search(r'\[SCENE:\s*(.*?)\]', narrator_response, re.IGNORECASE)
        if scene_match:
            scene_description = scene_match.group(1)

        # Handle Combat Start
        combat_start = False
        enemies = []
        if '[COMBAT_START]' in narrator_response:
            combat_start = True
            # Try to parse enemies JSON
            enemies_match = re.search(r'\[ENEMIES:\s*(\[.*?\])\]', narrator_response, re.IGNORECASE | re.DOTALL)
            if enemies_match:
                try:
                    import json
                    enemies_json_str = enemies_match.group(1)
                    # Fix potential single quotes JSON from AI
                    if "'" in enemies_json_str and '"' not in enemies_json_str:
                        enemies_json_str = enemies_json_str.replace("'", '"')
                    enemies = json.loads(enemies_json_str)
                except Exception as e:
                    print(f"Failed to parse enemies JSON: {e}")

        # Clean the response text (remove tags)
        # Remove all known tags: ADD, REMOVE, SCENE, COMBAT_START, COMBAT_END, ENEMIES
        clean_response = re.sub(r'\[(ADD|REMOVE|SCENE|ENEMIES):\s*.*?\]', '', narrator_response, flags=re.IGNORECASE | re.DOTALL)
        clean_response = clean_response.replace('[COMBAT_START]', '').replace('[COMBAT_END]', '').strip()
        
        # 4. Save updates
        if updated_inventory:
            campaign.character.inventory = inventory
            campaign.character.save()

        # Handle Combat End
        combat_end = False
        if '[COMBAT_END]' in narrator_response:
            combat_end = True
            campaign.combat_state = {"active": False, "enemies": [], "turn": 0}
            campaign.save()

        # Update Combat State (if enemies provided)
        if combat_start:
            campaign.combat_state = {
                "active": True,
                "enemies": enemies,
                "turn": 1
            }
            campaign.save()
        elif campaign.combat_state and campaign.combat_state.get('active'):
            # If already in combat, check if AI sent updated enemy status
            enemies_match = re.search(r'\[ENEMIES:\s*(\[.*?\])\]', narrator_response, re.IGNORECASE | re.DOTALL)
            if enemies_match:
                try:
                    import json
                    enemies_json_str = enemies_match.group(1)
                    if "'" in enemies_json_str and '"' not in enemies_json_str:
                        enemies_json_str = enemies_json_str.replace("'", '"')
                    updated_enemies = json.loads(enemies_json_str)
                    
                    # Update state
                    campaign.combat_state['enemies'] = updated_enemies
                    campaign.combat_state['turn'] = campaign.combat_state.get('turn', 1) + 1
                    campaign.save()
                    enemies = updated_enemies # For response
                except Exception as e:
                    print(f"Failed to parse updated enemies JSON: {e}")

        # 5. Save Interaction
        # Get the maximum turn_number for the current campaign and increment it
        last_interaction = Interaction.objects.filter(campaign=campaign).order_by('-turn_number').first()
        turn_number = (last_interaction.turn_number + 1) if last_interaction else 1
        
        interaction = Interaction.objects.create(
            campaign=campaign,
            turn_number=turn_number,
            player_input=player_input,
            narrator_response=clean_response
        )
        # Store player input and AI response in memory service
        memory_service = MemoryService()
        memory_service.store_memory(campaign_id=str(campaign.id), text=player_input, metadata={"type": "player_input", "turn": turn_number})
        memory_service.store_memory(campaign_id=str(campaign.id), text=clean_response, metadata={"type": "narrator_response", "turn": turn_number})
        # Return interaction AND updated character/inventory
        return Response({
            "id": interaction.id,
            "turn_number": interaction.turn_number,
            "player_input": interaction.player_input,
            "narrator_response": interaction.narrator_response,
            "inventory": inventory,
            "scene_description": scene_description,
            "combat_start": combat_start,
            "combat_end": combat_end,
            "enemies": enemies
        })