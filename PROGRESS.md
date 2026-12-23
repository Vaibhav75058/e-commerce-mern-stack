# ShopEase v2

- [x] Brief, local video at 2 fps, seven references, inventory and gap docs. Clean feature/shopease-v2 baseline. Node 24.22.0, build passed, ESLint 11 errors and 5 warnings, no tests. Local read-only API returned 13 products in three categories.
- [x] V1 audit below. Keep live data, secrets, branch, tags and local reference directory intact.
- [x] Sessions, verification, profile, wishlist and validation
- [x] Catalog, admin, reviews, stock and media
- [x] Checkout, Razorpay test adapter, lifecycle and invoice
- [ ] Storefront, assistant, responsive admin
- [ ] Replica set integration tests, Chromium and visual QA, release notes
- [ ] External sign-off on SMTP, Razorpay test dashboard/webhook, Gemini, seller/tax, shipping, hosting

## Baseline audit

| Screen or service | Existing behavior and gap |
| --- | --- |
| Home, navbar | Search/category/sort in memory. Banner query ignored, fabricated discount/rating fallback, dark fixed inline styles, no wishlist, URL filters, suggestions, compare or support. Remote API fallback. |
| Product, cart | Detail and local quantities work. No gallery, delivery eligibility, variants, review submission or stock cap. Shoe fallback used for unrelated products. |
| Login and register | bcrypt and user lookup exist. Long-lived localStorage JWT, no verification or reset screens. Server leaks plaintext OTP, missing cooldown. |
| Checkout, myorders, order detail | Saved address selection exists despite gap document. No address editor. Browser supplies prices, no inventory reconciliation, owner check missing, arbitrary status, delivery flag inconsistent. No payment provider, coupons, tracking or PDF. |
| Admin | Real product CRUD with category dropdown, order list/deliver and users. Revenue counts unpaid orders. Category writes public. User reads overexpose data. No audit, moderation, inventory alerts, uploads or date controls. |
| API | See BACKEND_API_INVENTORY.md for historical routes. Address, wishlist, reviews, Expo and granular status exist with limited validation and incomplete UI. Gemini already replaced OpenRouter, only fallback ranking, user text sent, no product cards. Wildcard CORS, raw error details, no readiness. Old seeder deletes products and supplies string categories. Do not run. |

