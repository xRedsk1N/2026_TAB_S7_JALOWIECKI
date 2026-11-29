from rest_framework import serializers
from .models import Zdjecie, Kategoria, ZdjecieKategoria

class ZdjecieSerializer(serializers.ModelSerializer):
    kategorie = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Kategoria.objects.all(),
        required=False,
        write_only=True
    )
    przypisane_kategorie = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Zdjecie
        fields = [
            'id', 'nazwa_pliku', 'opis', 'image', 'miniatura',
            'rozmiar', 'rozdzielczosc', 'data_wykonania', 'format',
            'uzytkownik', 'nosnik', 'kategorie', 'przypisane_kategorie'
        ]

    def validate_image(self, value):
        max_size = 25 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError("Maksymalny rozmiar zdjęcia to 25 MB.")
        return value

    def get_przypisane_kategorie(self, obj):
        relacje = ZdjecieKategoria.objects.filter(zdjecie=obj).select_related('kategoria')
        return [{'id': r.kategoria.id, 'nazwa': r.kategoria.nazwa} for r in relacje]

    def create(self, validated_data):
        kategorie_lista = validated_data.pop('kategorie', [])
        zdjecie = Zdjecie.objects.create(**validated_data)
        for kat in kategorie_lista:
            ZdjecieKategoria.objects.create(zdjecie=zdjecie, kategoria=kat)
        return zdjecie

class KategoriaSerializer(serializers.ModelSerializer):
    nadrzedna_nazwa = serializers.CharField(source='id_kat_nadrz.nazwa', read_only=True)

    class Meta:
        model = Kategoria
        fields = ['id', 'nazwa', 'id_kat_nadrz', 'nadrzedna_nazwa']