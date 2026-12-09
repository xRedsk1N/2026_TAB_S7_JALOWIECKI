from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Zdjecie, Kategoria, ZdjecieKategoria, Album, AlbumUzytkownik, AlbumZdjecie
from PIL import Image, ExifTags

class AlbumSerializer(serializers.ModelSerializer):
    wlasciciel_nazwa = serializers.CharField(source='uzytkownik.username', read_only=True)
    udostepnieni_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        required=False,
        write_only=True
    )
    udostepnieni_uzytkownicy = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Album
        fields = [
            'id', 'nazwa', 'uzytkownik', 'wlasciciel_nazwa',
            'udostepnieni_ids', 'udostepnieni_uzytkownicy'
        ]

    def get_udostepnieni_uzytkownicy(self, obj):
        relacje = AlbumUzytkownik.objects.filter(album=obj).select_related('uzytkownik')
        return [{'id': r.uzytkownik.id, 'username': r.uzytkownik.username} for r in relacje]

    def create(self, validated_data):
        udostepnieni = validated_data.pop('udostepnieni_ids', [])
        album = Album.objects.create(**validated_data)
        for user in udostepnieni:
            AlbumUzytkownik.objects.create(album=album, uzytkownik=user)
        return album


class ZdjecieSerializer(serializers.ModelSerializer):
    kategorie = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Kategoria.objects.all(),
        required=False,
        write_only=True
    )
    przypisane_kategorie = serializers.SerializerMethodField(read_only=True)

    albumy = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Album.objects.all(),
        required=False,
        write_only=True
    )
    przypisane_albumy = serializers.SerializerMethodField(read_only=True)

    nowy_album_nazwa = serializers.CharField(required=False, allow_blank=True, write_only=True)
    nowy_album_udostepnieni = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        required=False,
        write_only=True
    )

    exif = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Zdjecie
        fields = [
            'id', 'nazwa_pliku', 'opis', 'image', 'miniatura',
            'rozmiar', 'rozdzielczosc', 'data_wykonania', 'format',
            'uzytkownik', 'nosnik', 'kategorie', 'przypisane_kategorie',
            'albumy', 'przypisane_albumy',
            'nowy_album_nazwa', 'nowy_album_udostepnieni', 'exif'
        ]

    def validate_image(self, value):
        max_size = 25 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError("Maksymalny rozmiar zdjęcia to 25 MB.")
        return value

    def get_przypisane_kategorie(self, obj):
        relacje = ZdjecieKategoria.objects.filter(zdjecie=obj).select_related('kategoria')
        return [{'id': r.kategoria.id, 'nazwa': r.kategoria.nazwa} for r in relacje]

    def get_przypisane_albumy(self, obj):
        relacje = AlbumZdjecie.objects.filter(zdjecie=obj).select_related('album')
        return [{'id': r.album.id, 'nazwa': r.album.nazwa} for r in relacje]

    def create(self, validated_data):
        kategorie_lista = validated_data.pop('kategorie', [])
        albumy_lista = validated_data.pop('albumy', [])
        nowy_album_nazwa = validated_data.pop('nowy_album_nazwa', '').strip()
        nowy_album_udostepnieni = validated_data.pop('nowy_album_udostepnieni', [])

        zdjecie = Zdjecie.objects.create(**validated_data)
        
        for kat in kategorie_lista:
            ZdjecieKategoria.objects.create(zdjecie=zdjecie, kategoria=kat)

        for alb in albumy_lista:
            AlbumZdjecie.objects.create(zdjecie=zdjecie, album=alb)

        if nowy_album_nazwa:
            nowy_album = Album.objects.create(
                nazwa=nowy_album_nazwa,
                uzytkownik=zdjecie.uzytkownik
            )
            AlbumZdjecie.objects.create(zdjecie=zdjecie, album=nowy_album)
            for user in nowy_album_udostepnieni:
                AlbumUzytkownik.objects.get_or_create(album=nowy_album, uzytkownik=user)
        
        return zdjecie

    def get_exif(self, obj):
        wynik = {}
        if not obj.image:
            return wynik
        try:
            with obj.image.open('rb') as f:
                img = Image.open(f)
                surowy_exif = img.getexif()
                if not surowy_exif:
                    return wynik

                interesujace_tagi = {
                    'Make': 'Producent aparatu',
                    'Model': 'Model aparatu',
                    'DateTimeOriginal': 'Data wykonania (EXIF)',
                    'ExposureTime': 'Czas naświetlania',
                    'FNumber': 'Przysłona (f/)',
                    'ISOSpeedRatings': 'Czułość ISO',
                    'FocalLength': 'Ogniskowa (mm)',
                    'Software': 'Oprogramowanie',
                }

                for tag_id, wartosc in surowy_exif.items():
                    nazwa_tagu = ExifTags.TAGS.get(tag_id, tag_id)
                    if nazwa_tagu in interesujace_tagi:
                        wynik[interesujace_tagi[nazwa_tagu]] = str(wartosc)
        except Exception:
            pass
        return wynik

class KategoriaSerializer(serializers.ModelSerializer):
    pelna_sciezka = serializers.CharField(read_only=True)
    class Meta:
        model = Kategoria
        fields = ['id', 'nazwa', 'id_kat_nadrz', 'pelna_sciezka']