from rest_framework import serializers
from .models import Habit

class HabitSerializer(serializers.ModelSerializer):
    """
    Serializer for the Habit model.
    Includes validation if required.
    """
    class Meta:
        model = Habit
        fields = ('id', 'name', 'description', 'frequency', 'color', 'created_at', 'user')
        read_only_fields = ('id', 'created_at', 'user')

    def create(self, validated_data):
        # The user will be passed from the serializer context in the ViewSet
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            validated_data['user'] = request.user
        return super().create(validated_data)
