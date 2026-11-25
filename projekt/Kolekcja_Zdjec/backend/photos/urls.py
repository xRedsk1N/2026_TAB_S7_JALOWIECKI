from django.urls import path
from .views import ZdjecieListCreateView, KategoriaListCreateView

urlpatterns = [
    path('photos/', ZdjecieListCreateView.as_view(), name='photo-list'),
    path('kategorie/', KategoriaListCreateView.as_view(), name='kategoria-list')
]