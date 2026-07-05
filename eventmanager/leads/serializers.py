from rest_framework import serializers
from leads.models import Event, Booking

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['ticket_code']


    def validate(self, data):
        event = data['event']
        quantity = data['quantity']
        if event.booked_tickets + quantity > event.capacity:
            raise serializers.ValidationError("Overbooking error: Not enough seats remaining.")
        return data