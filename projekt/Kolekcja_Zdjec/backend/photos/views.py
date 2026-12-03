from django.shortcuts import render
from django.contrib.auth.models import User
from django.contrib.auth import authenticate

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response

from .models import Zdjecie, Kategoria
from .serializers import ZdjecieSerializer, KategoriaSerializer

class ZdjecieListCreateView(generics.ListCreateAPIView):
    queryset = Zdjecie.objects.all()
    serializer_class = ZdjecieSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    # def get_queryset(self):
    #     queryset = Zdjecie.objects.all()
    #     uzytkownik_id = self.request.query_params.get('uzytkownik')
    #     if uzytkownik_id:
    #         queryset = queryset.filter(uzytkownik_id=uzytkownik_id)
    #     return queryset

class KategoriaListCreateView(generics.ListCreateAPIView):
    queryset = Kategoria.objects.all()
    serializer_class = KategoriaSerializer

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