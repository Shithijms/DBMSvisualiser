from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("normalization", views.normalization, name="normalization"),
    path("tools", views.tools_index, name="tools_index"),
    path("tools/closure", views.closure_tool, name="closure_tool"),
    path("tools/candidate-keys", views.candidate_keys_tool, name="candidate_keys_tool"),
    path("tools/normal-forms", views.normal_forms_tool, name="normal_forms_tool"),
    path(
        "tools/dependency-analysis",
        views.dependency_analysis_tool,
        name="dependency_analysis_tool",
    ),
    path("guides", views.guides_index, name="guides_index"),
    path(
        "guides/database-normalization",
        views.database_normalization_guide,
        name="database_normalization_guide",
    ),
    path(
        "guides/functional-dependencies",
        views.functional_dependencies_guide,
        name="functional_dependencies_guide",
    ),
    path(
        "guides/normal-forms",
        views.normal_forms_guide,
        name="normal_forms_guide",
    ),
    path("about", views.about, name="about"),
    path("sitemap.xml", views.sitemap, name="sitemap"),
    path("robots.txt", views.robots_txt, name="robots_txt"),
]
