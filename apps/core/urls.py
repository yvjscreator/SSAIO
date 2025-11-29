from django.urls import path
from .views import PublicStoreView

urlpatterns = [
    path('store/config/', PublicStoreView.as_view(), name='public-store-config'),
]
