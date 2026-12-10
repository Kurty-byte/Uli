import assert from "node:assert/strict";
import test from "node:test";
import { MAX_ACTIVE_TAGS } from "../limits.ts";
import { classifyTagForClaim } from "./claim-lookup.ts";

const USER_ID = "user-123";
const OTHER_USER_ID = "user-456";

test("classifyTagForClaim returns claimable for user's own unclaimed tag", () => {
  const result = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 2,
    tag: {
      code: "k7QmX2pAz9",
      status: "unclaimed",
      owner_id: USER_ID,
      items: null,
    },
  });

  assert.deepEqual(result, {
    status: "claimable",
    code: "k7QmX2pAz9",
  });
});

test("classifyTagForClaim returns claimable for unowned unclaimed tag (owner_id null)", () => {
  const result = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 0,
    tag: {
      code: "7KQM2XPA",
      status: "unclaimed",
      owner_id: null,
      items: null,
    },
  });

  assert.deepEqual(result, {
    status: "claimable",
    code: "7KQM2XPA",
  });
});

test("classifyTagForClaim returns limit-reached when activeCount is at MAX_ACTIVE_TAGS", () => {
  const result = classifyTagForClaim({
    userId: USER_ID,
    activeCount: MAX_ACTIVE_TAGS,
    tag: {
      code: "k7QmX2pAz9",
      status: "unclaimed",
      owner_id: USER_ID,
      items: null,
    },
  });

  assert.equal(result.status, "error");
  if (result.status === "error") {
    assert.equal(result.reason, "limit-reached");
  }
});

test("classifyTagForClaim returns already-owned for user's own active tag with item", () => {
  const result = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 1,
    tag: {
      code: "k7QmX2pAz9",
      status: "active",
      owner_id: USER_ID,
      items: { id: "item-1", name: "Blue Backpack" },
    },
  });

  assert.deepEqual(result, {
    status: "already-owned",
    code: "k7QmX2pAz9",
    tagStatus: "active",
    itemId: "item-1",
    itemName: "Blue Backpack",
  });
});

test("classifyTagForClaim returns already-owned for user's own disabled tag", () => {
  const result = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 1,
    tag: {
      code: "k7QmX2pAz9",
      status: "disabled",
      owner_id: USER_ID,
      items: { id: "item-1", name: "Keys" },
    },
  });

  assert.deepEqual(result, {
    status: "already-owned",
    code: "k7QmX2pAz9",
    tagStatus: "disabled",
    itemId: "item-1",
    itemName: "Keys",
  });
});

test("classifyTagForClaim returns other-owner for another user's unclaimed or active tag", () => {
  const unclaimedOther = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 0,
    tag: {
      code: "k7QmX2pAz9",
      status: "unclaimed",
      owner_id: OTHER_USER_ID,
      items: null,
    },
  });
  assert.equal(unclaimedOther.status, "error");
  if (unclaimedOther.status === "error") {
    assert.equal(unclaimedOther.reason, "other-owner");
  }

  const activeOther = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 0,
    tag: {
      code: "k7QmX2pAz9",
      status: "active",
      owner_id: OTHER_USER_ID,
      items: { id: "item-9", name: "Laptop" },
    },
  });
  assert.equal(activeOther.status, "error");
  if (activeOther.status === "error") {
    assert.equal(activeOther.reason, "other-owner");
  }

  const claimedNoOwner = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 0,
    tag: {
      code: "k7QmX2pAz9",
      status: "active",
      owner_id: null,
      items: null,
    },
  });
  assert.equal(claimedNoOwner.status, "error");
  if (claimedNoOwner.status === "error") {
    assert.equal(claimedNoOwner.reason, "other-owner");
  }
});

test("classifyTagForClaim returns not-found when tag is null", () => {
  const result = classifyTagForClaim({
    userId: USER_ID,
    activeCount: 0,
    tag: null,
  });

  assert.equal(result.status, "error");
  if (result.status === "error") {
    assert.equal(result.reason, "not-found");
  }
});
