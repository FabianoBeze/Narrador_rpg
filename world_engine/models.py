from django.db import models
from django.contrib.auth.models import User

class Campaign(models.Model):
    player = models.ForeignKey(User, on_delete=models.CASCADE, related_name='campaigns')
    title = models.CharField(max_length=200, default="New Adventure")
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    system = models.CharField(max_length=50, default="D&D", help_text="Game System (e.g., D&D, Cyberpunk)")
    
    # Store high-level narrative context/summary here
    current_context = models.TextField(blank=True, help_text="AI summary of current situation")
    
    # Combat Persistence
    combat_state = models.JSONField(default=dict, blank=True, help_text="Stores active enemies, turn order, etc.")

    def __str__(self):
        return f"{self.title} - {self.player.username}"

class Character(models.Model):
    campaign = models.OneToOneField(Campaign, on_delete=models.CASCADE, related_name='character')
    name = models.CharField(max_length=100)
    character_class = models.CharField(max_length=50, blank=True)
    stats = models.JSONField(default=dict)  # Flexible storage for HP, STR, DEX, etc.
    inventory = models.JSONField(default=list)
    backstory = models.TextField(blank=True)

    def __str__(self):
        return self.name

class Interaction(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='interactions')
    turn_number = models.PositiveIntegerField()
    player_input = models.TextField()
    narrator_response = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    
    # Metadata for AI processing
    prompt_tokens = models.IntegerField(null=True, blank=True)
    completion_tokens = models.IntegerField(null=True, blank=True)

    class Meta:
        ordering = ['turn_number']
        unique_together = ['campaign', 'turn_number']

    def __str__(self):
        return f"Turn {self.turn_number} - {self.campaign.title}"
