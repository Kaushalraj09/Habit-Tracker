from rest_framework import serializers
from .models import HabitProgress

class HabitProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = HabitProgress
        fields = ('id', 'habit', 'date', 'completed')
        read_only_fields = ('id',)

    def validate(self, data):
        """
        Ensure the progress entry belongs to a habit owned by the user.
        """
        request = self.context.get('request')
        habit = data.get('habit')
        
        if request and request.user and habit and habit.user != request.user:
            raise serializers.ValidationError("You can only update progress for your own habits.")
            
        return data
