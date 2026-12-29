# Security Checklist

Part 1 is the short list that verasic-bugbot also uses; keep the two in sync. Part 2 is secbot's own.

These lines say where to look. They are not findings: report one only with an exploit that works against this code.

## Part 1: basics, on every diff

- **Injection**: user input reaching SQL/shell/eval/HTML without parameterization or escaping (XSS, SQLi, command injection)
- **Secrets**: hardcoded API keys, tokens, passwords; secrets logged or sent to client bundles (especially `NEXT_PUBLIC_` / `VITE_` prefixes)
- **AuthZ**: new endpoint/route missing the auth middleware its siblings have; object-level checks (can user A fetch user B's resource by ID?)
- **Path traversal**: user input in file paths without normalization
- **SSRF**: user-supplied URLs fetched server-side without allowlist
- **Unsafe deserialization**: parsing untrusted input into executable structures
- **CORS/CSRF**: wildcards origins with credentials; state-changing GET endpoints
- **Dependency**: new dependency added — obviously suspicious name/typosquat?
- **Sensitive data exposure**: PII/credentials in error messages, logs, or API responses that previously excluded them

## Part 2: go deeper where the diff goes

Work through every section whose topic the diff touches, and skip the others. For each check, find the line that enforces it. Then ask what happens on the paths around it: the second route, the retry, the cache hit, the error branch, the background job.

### Login tokens (JWT, OAuth, API keys, reset and invite links)

- **Which key, which algorithm**: the server fixes both. A token header (`alg`, `kid`, `jku`, `jwk`) never picks the algorithm, a file path, a URL or a key of another kind, such as a public key used as an HMAC secret
- **Meant for us, for this use**: signature, expiry, issuer, audience and token type are all checked. A refresh, reset, invite or ID token does not pass as an access token, and a token of one tenant or environment does not work in another
- **Decode is not verify**: claims are used only after the check, also in middleware, logging, cache keys and rate limits that run earlier
- **Can be ended**: logout, password change, role change and removal from a team stop existing tokens within the time the product promises. Refresh tokens are replaced on use, and reuse of an old one is noticed
- **One use means once**: reset, invite and magic links are used up atomically, expire, belong to one account and email, and are not returned in a response or logged
- **OAuth**: `state` and PKCE are bound to the browser session, `redirect_uri` is matched exactly, and accounts are linked only by an email the provider says is verified
- **At rest and in compare**: API keys and long-lived tokens are stored as a hash and compared in constant time

### Sessions and cookies

- **New ID when rights change**: at login, step-up and impersonation start and end. Otherwise an ID planted before login stays valid
- **Real end**: logout and expiry delete the session on the server, not only the cookie. Idle and absolute limits both hold, and activity does not extend the absolute one
- **MFA cannot be walked around**: the state between password and second factor opens nothing else. Remember-me, reset, API and older routes ask for it too
- **Cookie flags and scope**: `HttpOnly`, `Secure`, `SameSite`, and no parent `Domain` that untrusted subdomains share
- **Per-user data in shared places**: response caches, CDN rules, pooled objects, globals and queued work use the right identity in the key, and capture it at the right time
- **CSRF**: cookie-authenticated changes need a token or an origin check, also for JSON routes that accept other content types, login itself, and WebSocket upgrades

### Webhooks and callbacks

- **Raw bytes**: the signature covers the exact body that arrived, checked before parsing. The handler then uses that same body, not a re-serialized copy or unsigned headers and query values
- **Fails closed**: a missing header, empty secret, unknown sender or error in the check means reject. An unset secret must not turn into signing with an empty key
- **Replay**: the timestamp is inside the signed data and has a limit. The event ID is remembered at least that long, and stored together with the effect, so two copies at once act once
- **Right owner**: the secret belongs to the tenant or account that the event changes. A valid signature from customer A must not change customer B
- **Order and truth**: late or repeated events do not undo newer state. Amount, currency and status come from the signed event or the provider, not from the browser's return URL

### Cryptography

- **Randomness**: tokens, codes, keys and IDs that act as secrets come from a secure generator, with enough length left after truncation or formatting
- **Nonces and IVs**: never repeat under one key. Look at counters after a restart, several workers, copied state, random 96-bit nonces at high volume, and values derived from the content
- **Authenticated**: ciphertext uses an AEAD or encrypt-then-MAC, and nothing acts on plaintext before the tag is checked. Context such as tenant, record ID and version is bound in, so a valid blob cannot be moved to another row
- **Clear boundaries in what is signed**: joined fields need lengths or separators, because `"ab"+"c"` equals `"a"+"bc"`. One key has one purpose
- **Passwords**: argon2id, scrypt, bcrypt or PBKDF2 at a current cost. bcrypt ignores input after 72 bytes, which matters if something else is put in front
- **Compare**: constant time for secrets and MACs, on values of the same type and full length
- **Old formats**: a fallback for legacy data cannot be chosen by the attacker, and key rotation does not leave a retired key accepted for new data

### Redirects and outbound requests

- **Redirect target**: parse, then compare scheme and host exactly. Prefix, suffix and "contains" checks fail, and so do targets that start with two slashes or a slash and a backslash, `user@host`, control characters, and a check on a different form than the browser gets
- **What the redirect carries**: no token or code in a URL that goes to another origin or lands in `Referer`
- **Outbound address**: check every resolved IP, IPv6 and mapped forms included, against private, loopback, link-local and metadata ranges. Then connect to that same IP, because a second lookup can answer differently
- **Every hop**: redirects are followed only with the same check on each, and `Authorization`, cookies and signatures are dropped when the host changes
- **Second-hand fetches**: PDF and image renderers, link previews, feed and XML parsers, import by URL, and stored webhook targets

### Uploads, files and archives

- **Name and place**: the server chooses the stored path. A check on the joined path resolves symlinks and compares whole path parts, so a folder named `a` does not cover its neighbor `ab`
- **Type**: decided from the content by an allowlist, not from the extension or `Content-Type`. SVG and HTML are active content
- **Serving**: user files come from a separate origin, or as attachments with `nosniff` and a fixed type
- **Archives**: each entry's path, link target and type is checked, and total size, entry count and nesting are limited while unpacking, not by the sizes the header claims
- **Access**: download, thumbnail, preview, export and signed-URL routes check the owner as the main route does. Signed URLs cover method, path and expiry
- **Between check and use**: scan, validate and move act on the same bytes, and the file cannot be reached before the scan ends

### Rights and tenants

- **Every way in**: list, search, export, bulk, GraphQL, websocket, job and admin routes apply the same owner filter as the obvious one. For bulk, each ID is checked, not only the first
- **Mass assignment**: a body cannot set `role`, `owner_id`, `tenant_id`, price or verified flags
- **The parent too**: a route for document 9 of team A checks that the document is in that team
- **Limits under load**: check-then-act on balance, quota, coupon, seat or attempt counters is atomic. Lockout and rate limits count by something the attacker cannot change, not a forwarded header they send
- **Fails open**: an exception, timeout, `None` or unknown role in an authorization check means no
