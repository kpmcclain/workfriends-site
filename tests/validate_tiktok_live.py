#!/usr/bin/env python3
"""Check the TikTok Shop decision brief without contacting any external service."""
from pathlib import Path
import os
from playwright.sync_api import expect, sync_playwright

page_url = (Path(__file__).resolve().parents[1] / "tiktok-shop/index.html").as_uri()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
    for width in (390, 1440):
        context = browser.new_context(viewport={"width": width, "height": 900})
        context.route("http**/*", lambda route: route.abort())
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(page_url)
        tree = page.locator("#decision-body")
        field = page.locator("#tree-answer-field")

        def choose(label, next_label="Continue"):
            tree.get_by_role("button", name=label).click()
            tree.get_by_role("button", name=next_label).click()

        expect(tree.get_by_role("button", name="Continue")).to_be_disabled()
        choose("Already selling")
        expect(tree.get_by_role("heading")).to_have_text("What needs attention first?")
        choose("LIVE shopping readiness")
        expect(tree.locator(".step-meta")).to_have_text("Question 3 of 5")
        choose("We have a launch or event in mind")
        choose("Host and production capacity")
        choose("Find an operating partner", "Review your brief")
        expect(tree.get_by_text("Host and production capacity")).to_be_visible()
        assert "Host and production capacity" in field.input_value()
        assert page.evaluate("workfriendsActiveBrief.summary") == field.input_value()
        expect(page.locator("#brief-included")).to_be_visible()
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth + 1")

        tree.get_by_role("button", name="Edit answers").click()
        choose("Already selling")
        choose("LIVE shopping readiness")
        expect(tree.get_by_role("button", name="We have a launch or event in mind")).to_have_attribute("aria-pressed", "true")
        tree.get_by_role("button", name="Back").click()
        choose("Margins and investment")
        expect(tree.locator(".step-meta")).to_have_text("Question 3 of 3")
        choose("Help us decide", "Review your brief")
        assert "Margins and investment" in field.input_value()
        assert "LIVE" not in field.input_value()
        assert "Find an operating partner" not in field.input_value()
        tree.get_by_role("button", name="Start again").click()
        assert field.input_value() == ""
        expect(page.locator("#brief-included")).to_be_hidden()

        choose("Exploring the opportunity")
        choose("LIVE shopping readiness")
        choose("We haven’t gone LIVE yet")
        choose("Shop demand and product fit")
        choose("Help us decide", "Review your brief")
        assert "We haven’t gone LIVE yet" in field.input_value()
        assert not errors, errors
        context.close()
    browser.close()
print("LIVE, non-LIVE, edit, reset and inquiry brief checks passed on desktop and mobile.")
