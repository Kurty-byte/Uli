import test from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./safe-next.ts";

test("keeps same-site paths", () => {
  assert.equal(safeNext("/claim/Z5gTn3xWdM"), "/claim/Z5gTn3xWdM");
  assert.equal(safeNext("/dashboard?tab=1"), "/dashboard?tab=1");
});

test("rejects off-site and junk", () => {
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "evil",
    "",
    null,
    undefined,
    ["/x"],
  ]) {
    assert.equal(safeNext(bad), "/dashboard");
  }
});
