# Security review

## Findings addressed
- Removed the public Google Sheets edit URL from `admin.html` (high-value information disclosure).
- Kept the public Apps Script endpoint only for the existing lead flow; no service-role credential is present in the client bundle.
- Preserved safe text-node rendering for assistant replies; URLs are turned into links without injecting arbitrary HTML.
- Added phone length validation, existing honeypot handling, input length limits and disabled-submit state.
- Kept Cloudflare security headers and restrictive CSP; external navigation remains explicit and user initiated.

## Residual risks
- Google Apps Script `no-cors` prevents the browser from proving delivery. Verify submissions in the authorized Sheet or move the endpoint behind a server-side function with rate limiting.
- `admin.html` is informational, not an authenticated admin panel. Do not place private operational data there.
- Product prices, stock and specifications remain enquiry-based and must be confirmed before publishing.
