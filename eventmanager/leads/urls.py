from rest_framework import routers
from .api import EventViewSet, BookingViewSet

router = routers.DefaultRouter()
router.register('api/events', EventViewSet, 'events')
router.register('api/bookings', BookingViewSet, 'bookings')

urlpatterns = router.urls