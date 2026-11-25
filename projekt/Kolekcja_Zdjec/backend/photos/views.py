from django.shortcuts import render

from rest_framework import generics
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import Zdjecie, Kategoria
from .serializers import ZdjecieSerializer, KategoriaSerializer

class ZdjecieListCreateView(generics.ListCreateAPIView):
    queryset = Zdjecie.objects.all()
    serializer_class = ZdjecieSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)

class KategoriaListCreateView(generics.ListCreateAPIView):
    queryset = Kategoria.objects.all()
    serializer_class = KategoriaSerializer