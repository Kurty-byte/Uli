import test from "node:test";
import assert from "node:assert/strict";
import { getSiteUrl } from "./site-url.ts";

function withSiteUrl(value: string | undefined, fn: () => void) {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  if (value === undefined) {
    delete process.env.NEXT_PUBLIC_SITE_URL;
  } else {
    process.env.NEXT_PUBLIC_SITE_URL = value;
  }
  try {
    fn();
  } finally {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  }
}

test("returns valid NEXT_PUBLIC_SITE_URL", () => {
  withSiteUrl("https://uli.example.com", () => {
    assert.equal(getSiteUrl(), "https://uli.example.com");
  });
});

test("strips trailing slashes and surrounding whitespace", () => {
  withSiteUrl("  http://localhost:3000///  ", () => {
    assert.equal(getSiteUrl(), "http://localhost:3000");
  });
});

test("throws when NEXT_PUBLIC_SITE_URL is missing or invalid", () => {
  for (const bad of [undefined, "", "   ", "not-a-url", "/relative/path"]) {
    withSiteUrl(bad, () => {
      assert.throws(() => getSiteUrl(), {
        message: "NEXT_PUBLIC_SITE_URL must be a valid URL.",
      });
    });
  }
});
