from django.contrib import admin
from .models import Nosnik, Kategoria, Zdjecie, ZdjecieKategoria, Album, AlbumZdjecie, AlbumUzytkownik

admin.site.register(Nosnik)
admin.site.register(Kategoria)
admin.site.register(Zdjecie)
admin.site.register(ZdjecieKategoria)
admin.site.register(Album)
admin.site.register(AlbumZdjecie)
admin.site.register(AlbumUzytkownik)