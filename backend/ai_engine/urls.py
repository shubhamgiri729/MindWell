from django.urls import path

from .views import (
    StressAnalysisView,
    ChatView,
    ConversationAnalysisView,
    CurrentStressView,
)


urlpatterns = [

    path(
        "analyze-stress/",
        StressAnalysisView.as_view(),
        name="analyze-stress"
    ),

    path(
        "chat/",
        ChatView.as_view(),
        name="chat"
    ),

    path(
        "analyze-conversation/",
        ConversationAnalysisView.as_view(),
        name="analyze-conversation"
    ),

    path(
        "current-stress/",
        CurrentStressView.as_view(),
        name="current-stress"
    ),

]