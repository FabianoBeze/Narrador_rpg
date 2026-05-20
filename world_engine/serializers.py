from rest_framework import serializers
from .models import Campaign, Character, Interaction

class CharacterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Character
        fields = ['id', 'name', 'character_class', 'stats', 'inventory', 'backstory']

class InteractionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interaction
        fields = ['id', 'turn_number', 'player_input', 'narrator_response', 'timestamp']

class CampaignSerializer(serializers.ModelSerializer):
    character = CharacterSerializer(required=False)
    interactions = InteractionSerializer(many=True, read_only=True)

    class Meta:
        model = Campaign
        fields = ['id', 'title', 'system', 'description', 'created_at', 'updated_at', 'current_context', 'combat_state', 'character', 'interactions']
        read_only_fields = ['player', 'created_at', 'updated_at']

    def create(self, validated_data):
        character_data = validated_data.pop('character', None)
        campaign = Campaign.objects.create(**validated_data)
        
        if character_data:
            Character.objects.create(campaign=campaign, **character_data)
        
        return campaign

    def update(self, instance, validated_data):
        character_data = validated_data.pop('character', None)
        
        # Update Campaign fields
        instance.title = validated_data.get('title', instance.title)
        instance.system = validated_data.get('system', instance.system)
        instance.description = validated_data.get('description', instance.description)
        instance.current_context = validated_data.get('current_context', instance.current_context)
        instance.save()

        # Update Character fields if provided
        if character_data and hasattr(instance, 'character'):
            character = instance.character
            character.name = character_data.get('name', character.name)
            character.character_class = character_data.get('character_class', character.character_class)
            character.stats = character_data.get('stats', character.stats)
            character.inventory = character_data.get('inventory', character.inventory)
            character.backstory = character_data.get('backstory', character.backstory)
            character.save()
            
        return instance
