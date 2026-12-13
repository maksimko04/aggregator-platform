import test from "node:test";
import assert from "node:assert/strict";
import { expiresIn, signJwt, verifyJwt } from "./jwt";

test("jwt verifies only an untampered, unexpired token signed with the same secret", () => {
  const payload = { sub: 7, exp: expiresIn(60_000) };
  const token = signJwt(payload, "secret");
  assert.deepEqual(verifyJwt(token, "secret"), payload);
  assert.equal(verifyJwt(token, "other-secret"), null);

  const [header, , sign] = token.split(".");
  const forgedBody = Buffer.from(JSON.stringify({ sub: 8, exp: expiresIn(60_000) })).toString("base64url");
  assert.equal(verifyJwt(`${header}.${forgedBody}.${sign}`, "secret"), null);

  assert.equal(verifyJwt(signJwt({ exp: expiresIn(-1000) }, "secret"), "secret"), null);
  assert.equal(verifyJwt("garbage", "secret"), null);
});
