# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models
from django.contrib.auth.models import User
from PIL import Image
from io import BytesIO
from django.core.files.base import ContentFile
import os

class Nosnik(models.Model):
    typ_nosnika = models.CharField(max_length=100)
    pojemnosc_mb = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'nosnik'


class Kategoria(models.Model):
    nazwa = models.CharField(max_length=100)
    id_kat_nadrz = models.ForeignKey('self', models.DB_CASCADE, db_column='id_kat_nadrz', blank=True, null=True)

    def pelna_sciezka(self):
        sciezka = [self.nazwa]
        obecna = self.id_kat_nadrz
        odwiedzone = {self.id}
        while obecna and obecna.id not in odwiedzone:
            sciezka.append(obecna.nazwa)
            odwiedzone.add(obecna.id)
            obecna = obecna.id_kat_nadrz
        return " -> ".join(reversed(sciezka))

    def pobierz_id_z_potomkami(self):
        wynik = {self.id}
        do_sprawdzenia = [self.id]
        while do_sprawdzenia:
            obecne_id = do_sprawdzenia.pop()
            dzieci_ids = Kategoria.objects.filter(id_kat_nadrz_id=obecne_id).values_list('id', flat=True)
            for dziecko_id in dzieci_ids:
                if dziecko_id not in wynik:
                    wynik.add(dziecko_id)
                    do_sprawdzenia.append(dziecko_id)
        return list(wynik)

    def __str__(self):
        return self.pelna_sciezka()

    class Meta:
        managed = False
        db_table = 'kategoria'


class Zdjecie(models.Model):
    nazwa_pliku = models.CharField(max_length=200)
    opis = models.TextField(blank=True, null=True)
    image =models.ImageField(upload_to='uploads/')
    miniatura = models.ImageField(upload_to='thumbnails/', blank=True, null=True)
    rozmiar = models.IntegerField(blank=True, null=True)
    rozdzielczosc = models.CharField(max_length=50, blank=True, null=True)
    data_wykonania = models.DateField(blank=True, null=True)
    format = models.CharField(max_length=20, blank=True, null=True)
    uzytkownik = models.ForeignKey(User, models.DB_CASCADE, blank=True, null=True)
    nosnik = models.ForeignKey(Nosnik, models.DB_SET_NULL, blank=True, null=True)

    def __str__(self):
            return f"{self.nazwa_pliku}{self.format}"

    def save(self, *args, **kwargs):
        if self.image and not self.rozmiar:
            name, ext = os.path.splitext(self.image.name)
            if not self.nazwa_pliku:
                self.nazwa_pliku = name
            self.format = ext.lower()
            self.rozmiar = round(self.image.size / 1024)  # przeliczenie bajtów na KB
            
            try:
                img = Image.open(self.image)
                self.rozdzielczosc = f"{img.width}x{img.height}"
                thumb = img.copy()
                if thumb.mode in ("RGBA", "P"):
                    thumb = thumb.convert("RGB")
                thumb.thumbnail((300, 300))

                thumb_io = BytesIO()
                thumb.save(thumb_io, format="JPEG", quality=80)
                thumb_name = f"thumb_{name}.jpg"
                self.miniatura.save(thumb_name, ContentFile(thumb_io.getvalue()), save=False)
            except Exception as e:
                print("Błąd przetwarzania obrazu/miniatury:", e)

        super().save(*args, **kwargs)
        

    class Meta:
        managed = False
        db_table = 'zdjecie'


class ZdjecieKategoria(models.Model):
    zdjecie = models.ForeignKey(Zdjecie, models.DB_CASCADE, blank=True, null=True)
    kategoria = models.ForeignKey(Kategoria, models.DB_CASCADE, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'zdjecie_kategoria'
        unique_together = (('zdjecie', 'kategoria'),)


class Album(models.Model):
    nazwa = models.CharField(max_length=150)
    uzytkownik = models.ForeignKey(User, models.DB_CASCADE, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'album'


class AlbumZdjecie(models.Model):
    album = models.ForeignKey(Album, models.DB_CASCADE, blank=True, null=True)
    zdjecie = models.ForeignKey(Zdjecie, models.DB_CASCADE, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'album_zdjecie'
        unique_together = (('album', 'zdjecie'),)

class AlbumUzytkownik(models.Model):
    album = models.ForeignKey(Album, models.DB_CASCADE, blank=True, null=True)
    uzytkownik = models.ForeignKey(User, models.DB_CASCADE, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'album_uzytkownik'
        unique_together = (('album', 'uzytkownik'),)