from django.shortcuts import render
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.db.models import Q

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response

from .models import Zdjecie, Kategoria, Album
from .serializers import ZdjecieSerializer, KategoriaSerializer, AlbumSerializer

class ZdjecieListCreateView(generics.ListCreateAPIView):
    serializer_class = ZdjecieSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    def get_queryset(self):
        queryset = Zdjecie.objects.all().distinct()

        
        user_id = self.request.query_params.get('uzytkownik')
        if user_id:
            queryset = queryset.filter(
                Q(uzytkownik_id=user_id) |
                Q(albumzdjecie__isnull=True) |
                Q(albumzdjecie__album__uzytkownik_id=user_id) |
                Q(albumzdjecie__album__albumuzytkownik__uzytkownik_id=user_id)
            )

        slowo_klucz = self.request.query_params.get('szukaj')
        data_od = self.request.query_params.get('data_od')
        data_do = self.request.query_params.get('data_do')
        kategoria_id = self.request.query_params.get('kategoria')
        album_id = self.request.query_params.get('album')
        
        if slowo_klucz:
            queryset = queryset.filter(
                Q(opis__icontains=slowo_klucz) | Q(nazwa_pliku__icontains=slowo_klucz) | Q(format__icontains=slowo_klucz)
            )
        if data_od:
            queryset = queryset.filter(data_wykonania__gte=data_od)
        if data_do:
            queryset = queryset.filter(data_wykonania__lte=data_do)
        if kategoria_id:
            try:
                wybrana_kat = Kategoria.objects.get(id=kategoria_id)
                wszystkie_ids = wybrana_kat.pobierz_id_z_potomkami()
                queryset = queryset.filter(zdjeciekategoria__kategoria_id__in=wszystkie_ids)
            except Kategoria.DoesNotExist:
                queryset = queryset.none()
        if album_id:
            queryset = queryset.filter(albumzdjecie__album_id=album_id)

        return queryset

class KategoriaListCreateView(generics.ListCreateAPIView):
    queryset = Kategoria.objects.all()
    serializer_class = KategoriaSerializer


class AlbumListCreateView(generics.ListCreateAPIView):
    serializer_class = AlbumSerializer

    def get_queryset(self):
        queryset = Album.objects.all().distinct()
        user_id = self.request.query_params.get('uzytkownik')
        if user_id:
            queryset = queryset.filter(
                Q(uzytkownik_id=user_id) | Q(albumuzytkownik__uzytkownik_id=user_id)
            )
        return queryset


class UzytkownicyListView(APIView):
    def get(self, request):
        users = User.objects.all().values('id', 'username')
        return Response(list(users))


class RejestracjaView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        if not username or not password:
            return Response({'error': 'Podaj login i hasło'}, status=status.HTTP_400_BAD_REQUEST)
        if User.objects.filter(username=username).exists():
            return Response({'error': 'Taki użytkownik już istnieje'}, status=status.HTTP_400_BAD_REQUEST)
        
        user = User.objects.create_user(username=username, password=password)
        return Response({'id': user.id, 'username': user.username}, status=status.HTTP_201_CREATED)

class LogowanieView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(username=username, password=password)
        if user is not None:
            return Response({'id': user.id, 'username': user.username}, status=status.HTTP_200_OK)
        return Response({'error': 'Błędny login lub hasło'}, status=status.HTTP_401_UNAUTHORIZED)