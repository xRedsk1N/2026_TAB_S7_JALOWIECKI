from rest_framework import serializers
from .models import Photo

class PhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Photo
        fields = [
            'id', 'nazwa', 'opis', 'image', 'rozmiar', 
            'rozdzielczosc', 'data_wykonania', 'format', 'kategoria'
        ]

    def validate_image(self, value):
        max_size = 10 * 1024 * 1024  # Limit 10 MB
        if value.size > max_size:
            raise serializers.ValidationError("Maksymalny rozmiar zdjęcia to 10 MB.")
        return value