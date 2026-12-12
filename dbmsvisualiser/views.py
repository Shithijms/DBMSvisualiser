from xml.sax.saxutils import escape

from django.http import HttpResponse
from django.shortcuts import redirect, render
from django.urls import reverse


def home(request):
    return redirect("normalization")


def normalization(request):
    return render(request, "normalization.html")


def tools_index(request):
    return render(request, "tools/tools_index.html")


def _tool_page(request, title, description, template):
    return render(
        request,
        template,
        {
            "tool_title": title,
            "tool_description": description,
        },
    )


def closure_tool(request):
    return _tool_page(
        request,
        "Attribute closure",
        "Expand X+ one dependency at a time and see exactly why each attribute is reachable.",
        "tools/closure.html",
    )


def candidate_keys_tool(request):
    return _tool_page(
        request,
        "Candidate keys",
        "Find every minimal key, then see which attributes are prime and non-prime.",
        "tools/candidate_keys.html",
    )


def normal_forms_tool(request):
    return _tool_page(
        request,
        "Normal form checker",
        "Check 2NF, 3NF, and BCNF against the same dependency rules used by the visualiser.",
        "tools/normal_forms.html",
    )


def dependency_analysis_tool(request):
    return _tool_page(
        request,
        "Dependency analysis",
        "Classify a functional dependency as full, partial, transitive, or a BCNF violation.",
        "tools/dependency.html",
    )


def guides_index(request):
    return render(request, "guides/index.html")


def database_normalization_guide(request):
    return render(
        request,
        "guides/database_normalization.html",
        {
            "guide_title": "Database Normalization: A Practical Guide",
            "guide_description": (
                "Learn why relational databases are normalized, how 1NF through "
                "BCNF differ, and how to analyze a schema with an interactive calculator."
            ),
        },
    )


def functional_dependencies_guide(request):
    return render(
        request,
        "guides/functional_dependencies.html",
        {
            "guide_title": "Functional Dependencies, Closures, and Candidate Keys",
            "guide_description": (
                "Understand functional dependencies, attribute closure, and "
                "candidate keys with a worked relational database example."
            ),
        },
    )


def normal_forms_guide(request):
    return render(
        request,
        "guides/normal_forms.html",
        {
            "guide_title": "1NF, 2NF, 3NF, and BCNF Explained",
            "guide_description": (
                "Compare the rules for first, second, and third normal form and "
                "BCNF, with practical guidance for checking a relation."
            ),
        },
    )


def sitemap(request):
    view_names = (
        "normalization",
        "tools_index",
        "closure_tool",
        "candidate_keys_tool",
        "normal_forms_tool",
        "dependency_analysis_tool",
        "guides_index",
        "database_normalization_guide",
        "functional_dependencies_guide",
        "normal_forms_guide",
        "about",
    )
    locations = "".join(
        f"<url><loc>{escape(request.build_absolute_uri(reverse(name)))}</loc></url>"
        for name in view_names
    )
    content = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        f"{locations}</urlset>"
    )
    return HttpResponse(content, content_type="application/xml; charset=utf-8")


def robots_txt(request):
    sitemap_url = request.build_absolute_uri(reverse("sitemap"))
    content = f"User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: {sitemap_url}\n"
    return HttpResponse(content, content_type="text/plain; charset=utf-8")


def about(request):
    return render(request, "about.html")
