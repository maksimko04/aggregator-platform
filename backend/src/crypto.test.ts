import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "./crypto";

test("password hash verifies only the right password", () => {
  const stored = hashPassword("secret123");
  assert.equal(verifyPassword("secret123", stored), true);
  assert.equal(verifyPassword("secret124", stored), false);
});
