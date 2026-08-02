import assert from "node:assert/strict";
import test from "node:test";

import {
  createOAuthAuthorizationRedirect,
  OAUTH_AUTHORIZATION_REDIRECT_STATUS,
} from "../src/oauth-authorization-redirect.js";

test("returns an explicit temporary 302 redirect", () => {
  const redirectLocation =
    "https://oauth-redirect.example.test/r/custom-app?code=redacted&state=redacted";

  const response = createOAuthAuthorizationRedirect(redirectLocation);

  assert.equal(response.status, OAUTH_AUTHORIZATION_REDIRECT_STATUS);
  assert.equal(response.headers.get("location"), redirectLocation);
});

test("rejects a malformed redirect location", () => {
  assert.throws(
    () => createOAuthAuthorizationRedirect("not-a-valid-absolute-url"),
    TypeError,
  );
});
