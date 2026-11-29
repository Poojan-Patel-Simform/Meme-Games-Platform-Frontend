# Static CSP instead of a nonce-based CSP

The app ships a static Content-Security-Policy from `next.config.ts` that allows `'unsafe-inline'` scripts, instead of a per-request nonce set in `proxy.ts`.

A nonce must be generated per request, which forces every page to render dynamically. That defeats `cacheComponents` and `partialPrefetching`, the main reason this project runs on current Next.js. The remaining headers (HSTS, `frame-ancestors 'none'`, `object-src 'none'`, `connect-src 'self'`) still block framing, plugin content and cross-origin data exfiltration. XSS is mitigated by React escaping and the rule against unsanitized `dangerouslySetInnerHTML`.

## Considered options

- **Nonce-based CSP** — strictest script policy, but turns off static rendering and PPR for all routes.
- **Hash-based CSP** — would keep static pages, but Next's inline bootstrap scripts change per build and the tooling is still experimental.
- **Static CSP with `'unsafe-inline'`** — chosen.

## Consequences

- Inline script injection is not blocked by CSP; sanitization rules (DOMPurify) carry that weight.
- Revisit if Next.js ships stable hash-based CSP support for prerendered pages.
