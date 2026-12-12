from xml.etree import ElementTree

from django.test import TestCase


class ProductPageTests(TestCase):
    def test_home_directs_to_normalization(self):
        response = self.client.get("/")

        self.assertRedirects(response, "/normalization", fetch_redirect_response=False)

    def test_normalization_page_uses_the_main_visualizer(self):
        response = self.client.get("/normalization")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'id="attributes"')
        self.assertContains(response, 'id="fds"')
        self.assertContains(response, "/static/js/pages/normalizationPage.js")

    def test_tools_and_about_pages_render(self):
        pages = [
            ("/tools", "Candidate keys"),
            ("/tools/closure", "closurePage.js"),
            ("/tools/candidate-keys", "candidateKeysPage.js"),
            ("/tools/normal-forms", "normalFormsPage.js"),
            ("/tools/dependency-analysis", "dependencyPage.js"),
            ("/guides", "DBMS normalization guides"),
            ("/guides/database-normalization", "Worked example: enrollments"),
            ("/guides/functional-dependencies", "Calculate an attribute closure"),
            ("/guides/normal-forms", "Compare 1NF, 2NF, 3NF, and BCNF"),
            ("/about", "Shared analysis"),
        ]

        for path, expected_content in pages:
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, expected_content)
                if path == "/tools/closure":
                    self.assertContains(
                        response,
                        'name="description" content="Expand X+ one dependency at a time',
                    )

    def test_normalization_page_has_search_metadata_and_structured_data(self):
        response = self.client.get("/normalization?source=test")

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "<title>DBMS Normalization Calculator")
        self.assertContains(
            response,
            '<link rel="canonical" href="http://testserver/normalization">',
        )
        self.assertContains(response, 'property="og:title"')
        self.assertContains(response, '"@type": "WebApplication"')

    def test_sitemap_and_robots_publish_public_routes(self):
        sitemap_response = self.client.get("/sitemap.xml")
        self.assertEqual(sitemap_response.status_code, 200)
        self.assertEqual(sitemap_response["Content-Type"], "application/xml; charset=utf-8")

        sitemap = ElementTree.fromstring(sitemap_response.content)
        namespace = {"sitemap": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        locations = {
            element.text
            for element in sitemap.findall("sitemap:url/sitemap:loc", namespace)
        }
        self.assertIn("http://testserver/guides/database-normalization", locations)
        self.assertIn("http://testserver/tools/normal-forms", locations)

        robots_response = self.client.get("/robots.txt")
        self.assertEqual(robots_response.status_code, 200)
        self.assertContains(robots_response, "Allow: /")
        self.assertContains(robots_response, "Disallow: /admin/")
        self.assertContains(robots_response, "Sitemap: http://testserver/sitemap.xml")
