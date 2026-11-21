from django.db import models
from PIL import Image
import os

class Photo(models.Model):
    nazwa = models.CharField(max_length=200, blank=True)
    opis = models.TextField(blank=True)
    image = models.ImageField(upload_to='uploads/')
    rozmiar = models.CharField(max_length=50, blank=True) 
    rozdzielczosc = models.CharField(max_length=50, blank=True)
    data_wykonania = models.DateField(null=True, blank=True)
    format = models.CharField(max_length=20, blank=True) 
    kategoria = models.CharField(max_length=100, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if self.image and not self.rozmiar:
            name, ext = os.path.splitext(self.image.name)
            if not self.nazwa:
                self.nazwa = name
            self.format = ext.lower()
            self.rozmiar = str(round(self.image.size / 1024))  # przeliczenie bajtów na KB
            
            try:
                img = Image.open(self.image)
                self.rozdzielczosc = f"{img.width}x{img.height}"
            except Exception:
                pass

        super().save(*args, **kwargs)