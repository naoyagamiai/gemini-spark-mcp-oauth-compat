/**
 * Creates the authorization response that returns the user agent to the OAuth
 * client's registered redirect URI.
 *
 * The explicit 302 matches the Cloudflare Workers OAuth Provider reference
 * implementation and is covered by a regression test in this repository.
 */
export const OAUTH_AUTHORIZATION_REDIRECT_STATUS = 302 as const;

export function createOAuthAuthorizationRedirect(redirectLocation: string): Response {
  const validatedRedirectUrl = new URL(redirectLocation);

  return Response.redirect(
    validatedRedirectUrl.toString(),
    OAUTH_AUTHORIZATION_REDIRECT_STATUS,
  );
}
