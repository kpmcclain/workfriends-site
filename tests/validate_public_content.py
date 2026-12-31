#!/usr/bin/env python3
"""Static regression checks for Workfriends' public reference and offer copy.

Run from any directory: python3 tests/validate_public_content.py
No build step or third-party packages are required.
"""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


def normalized(text):
    return re.sub(r"\s+", " ", text).strip()


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.text = []
        self.scripts = []
        self.current_script = None
        self.suppressed = 0
        self.canonicals = []
        self.robots = []
        self.feed((ROOT / path).read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("style", "script", "svg"):
            self.suppressed += 1
        if tag == "script":
            self.current_script = [attrs.get("type", ""), ""]
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        if tag == "meta" and attrs.get("name") == "robots":
            self.robots.append(attrs.get("content", ""))

    def handle_endtag(self, tag):
        if tag == "script" and self.current_script is not None:
            self.scripts.append(self.current_script)
            self.current_script = None
        if tag in ("style", "script", "svg"):
            self.suppressed -= 1

    def handle_data(self, data):
        if self.current_script is not None:
            self.current_script[1] += data
        elif not self.suppressed:
            self.text.append(data)

    @property
    def visible(self):
        return normalized(" ".join(self.text))

    @property
    def structured(self):
        return [json.loads(content) for kind, content in self.scripts
                if kind == "application/ld+json"]


class PublicContentTests(unittest.TestCase):
    def test_all_structured_data_is_valid_json(self):
        for path in ROOT.rglob("*.html"):
            with self.subTest(path=path.relative_to(ROOT)):
                page = Page(path.relative_to(ROOT))
                for data in page.structured:
                    self.assertEqual(data["@context"], "https://schema.org")
                if path.name == "404.html":
                    self.assertEqual(page.canonicals, [])
                else:
                    self.assertEqual(len(page.canonicals), 1)
                    self.assertTrue(page.canonicals[0].startswith("https://www.getworkfriends.co/"))

    def test_edited_faq_schema_matches_visible_answers(self):
        for path in ("creator-commerce/index.html", "for-ai.html"):
            page = Page(path)
            for data in page.structured:
                for node in data.get("@graph", []):
                    if node.get("@type") == "FAQPage":
                        for question in node["mainEntity"]:
                            with self.subTest(page=path, question=question["name"]):
                                self.assertIn(normalized(question["name"]), page.visible)
                                self.assertIn(normalized(question["acceptedAnswer"]["text"]), page.visible)

    def test_free_fit_call_and_paid_scope_are_distinct(self):
        for path in ("creator-commerce/index.html", "for-ai.html"):
            text = Page(path).visible
            with self.subTest(path=path):
                self.assertIn("free fit call", text)
                self.assertIn("scoped paid work", text)
                self.assertNotIn("free Market Opportunity Snapshot", text)
        tiktok = Page("tiktok-shop/index.html").visible
        self.assertIn("agreed scope and fee before work begins", tiktok)
        self.assertNotIn("free Market Opportunity Snapshot", tiktok)
        contact = Page("contact/index.html").visible
        self.assertIn("free 20-minute call", contact)
        self.assertIn("Aligned incentives. We win when you win.", contact)
        self.assertNotIn("scoped separately as paid work", contact)

    def test_conversion_scope_preserves_brands_and_paid_engagement(self):
        home = Page("index.html").visible
        self.assertIn("New clients.", home)
        self.assertIn("New channels.", home)
        self.assertIn("New revenue.", home)
        self.assertIn("You're not hiring one salesperson. You're getting a network.", home)
        self.assertIn("Relationships that do more than open doors.", home)
        self.assertIn("We put our relationships to work to help you win business now and build channels that compound.", home)
        self.assertIn("We use our relationships to get you in front of the right buyers and partners. Then we help you shape the deal and close it.", home)
        self.assertIn("Let’s talk revenue", home)
        self.assertIn("The first 20-minute call is free",home)
        for path in ("index.html", "revenue-channels/index.html", "agency-channel-build/index.html"):
            self.assertIn("Revenue Build", Page(path).visible)
        channels = Page("revenue-channels/index.html").visible
        self.assertIn("Can a brand hire Workfriends directly?", channels)
        agency = Page("agency-channel-build/index.html").visible
        self.assertIn("Illustrative build", agency)
        self.assertIn("Direct brand work does not require an agency-channel build", agency)
        self.assertIn("/agency-channel-build/", (ROOT / "sitemap.xml").read_text())
        self.assertNotIn("/review/", (ROOT / "sitemap.xml").read_text())
        self.assertNotIn("sprint fees", (ROOT / "llms.txt").read_text())
        for name in ("Rebekah", "Reacher", "OuterSignal", "Recom", "Levanta", "Dial-Up"):
            self.assertNotIn(name, agency)

    def test_partner_names_require_public_approval(self):
        for path in ROOT.rglob("*.html"):
            page = Page(path.relative_to(ROOT))
            for name in ("Outlandish", "Astra Media", "Ampley", "Dubble", "Get Live", "Social Commerce Fest"):
                # Only the approved organization and caption pairs in the About carousel.
                captions = {"Outlandish": "Live commerce", "Astra Media": "Current partner & former role",
                            "Ampley": "Audience development", "Dubble": "Content clipping",
                            "Social Commerce Fest": "Industry events"}
                if path == ROOT / "about/index.html" and name in captions:
                    self.assertEqual(page.visible.count(name), 1)
                    entry = page.visible.partition("Our network & experience")[2]
                    self.assertIn(name + " " + captions[name], entry)
                else:
                    self.assertNotIn(name, page.visible)
            self.assertNotIn("100M+", page.visible)
            self.assertNotIn("$1.4B", page.visible)
            self.assertNotIn("All upside. No overhead", page.visible)
        self.assertIn("Owned short-form networks", Page("audience-development/index.html").visible)
        self.assertNotIn("Astra Media", (ROOT / "llms.txt").read_text())

    def test_universe_reference_matches_the_simplified_page(self):
        ai = Page("for-ai.html").visible
        self.assertNotIn("167 concepts and 19 commercial pathways", ai)
        self.assertNotIn("readable map of roles, capabilities and outcomes", ai)
        self.assertIn("belief, explanation of the network and invitation to participate", ai)
        universe = Page("universe/index.html").visible
        self.assertIn("People outlast companies.", universe)
        self.assertIn("Find your place in the network", universe)

    def test_thanks_remains_noindex_and_outside_sitemap(self):
        self.assertTrue(any("noindex" in rule for rule in Page("thanks/index.html").robots))
        self.assertNotIn("/thanks/", (ROOT / "sitemap.xml").read_text())


if __name__ == "__main__":
    unittest.main(verbosity=2)
