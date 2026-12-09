from django.urls import path
from .views import ZdjecieListCreateView, KategoriaListCreateView, AlbumListCreateView, UzytkownicyListView, RejestracjaView, LogowanieView

urlpatterns = [
    path('photos/', ZdjecieListCreateView.as_view(), name='photo-list'),
    path('kategorie/', KategoriaListCreateView.as_view(), name='kategoria-list'),
    path('albumy/', AlbumListCreateView.as_view(), name='album-list'),
    path('uzytkownicy/', UzytkownicyListView.as_view(), name='uzytkownicy-list'),
    path('rejestracja/', RejestracjaView.as_view(), name='rejestracja'),
    path('logowanie/', LogowanieView.as_view(), name='logowanie')
]