import test from "node:test";
import assert from "node:assert/strict";
import { extractUliTagCode } from "./qr-scan.ts";

test("extracts code from official uli.vercel.app URL", () => {
  assert.equal(
    extractUliTagCode("https://uli.vercel.app/t/k7QmX2pAz9"),
    "k7QmX2pAz9",
  );
  assert.equal(
    extractUliTagCode("https://uli-preview.vercel.app/t/7KQM-2XPA/?ref=qr"),
    "7KQM2XPA",
  );
});

test("extracts code from custom allowed origins", () => {
  assert.equal(
    extractUliTagCode("http://localhost:3000/t/k7QmX2pAz9", [
      "http://localhost:3000",
    ]),
    "k7QmX2pAz9",
  );
  assert.equal(
    extractUliTagCode("https://uli.velascokvm.me/t/7KQM-2XPA/", [
      "https://uli.velascokvm.me/something",
    ]),
    "7KQM2XPA",
  );
});

test("extracts plain tag codes and normalizes dashes/spaces", () => {
  assert.equal(extractUliTagCode("k7QmX2pAz9"), "k7QmX2pAz9");
  assert.equal(extractUliTagCode(" 7KQM-2XPA "), "7KQM2XPA");
});

test("rejects unrelated URLs, non-tag paths, and structured QR schemes", () => {
  assert.equal(extractUliTagCode("https://example.com/t/k7QmX2pAz9"), null);
  assert.equal(extractUliTagCode("https://uli.vercel.app/dashboard"), null);
  assert.equal(extractUliTagCode("https://uli.vercel.app/t/ab"), null);
  assert.equal(extractUliTagCode("WIFI:T:WPA;S:Home;P:secret;;"), null);
  assert.equal(extractUliTagCode("mailto:hello@example.com"), null);
  assert.equal(extractUliTagCode("tel:+639171234567"), null);
  assert.equal(extractUliTagCode(""), null);
  assert.equal(extractUliTagCode("abc"), null);
});
