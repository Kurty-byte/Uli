import test from "node:test";
import assert from "node:assert/strict";
import { getRequestOrigin, getSiteUrl } from "./site-url.ts";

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

test("getRequestOrigin returns request.url origin when no forwarded headers", () => {
  const origin = getRequestOrigin({
    url: "http://localhost:3150/auth/callback?code=abc",
    headers: new Headers(),
  });
  assert.equal(origin, "http://localhost:3150");
});

test("getRequestOrigin uses x-forwarded-host and x-forwarded-proto for tunnels", () => {
  const origin = getRequestOrigin({
    url: "http://localhost:3150/auth/callback?code=abc",
    headers: new Headers({
      "x-forwarded-host": "uli.example.me, proxy.internal",
      "x-forwarded-proto": "https, http",
    }),
  });
  assert.equal(origin, "https://uli.example.me");
});

test("getRequestOrigin falls back when x-forwarded-host is malformed", () => {
  const origin = getRequestOrigin({
    url: "http://localhost:3150/dashboard",
    headers: new Headers({
      "x-forwarded-host": "evil.com/path?x=1",
      "x-forwarded-proto": "https",
    }),
  });
  assert.equal(origin, "http://localhost:3150");
});
