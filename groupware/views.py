from django.http import HttpResponse


def index(request):
    return HttpResponse('Groupware BUAP API — v2')
