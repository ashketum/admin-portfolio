# Admin UI refinement notes

## Changes
- Added `frontend/admin-auth.js` as a shared session gate on dashboard, list, and edit pages. Direct navigation without an active login session redirects to login.
- Added a consistent logout control to standalone management pages.
- Reworked Certifications styling into `frontend/cert.css` to match the black / charcoal / gold Skills admin theme, including cards, actions, modal, and responsive layout.
- Added an Add Certification shortcut from the certifications listing.
- Added `frontend/admin-auth.css` for shared standalone-page logout styling.

## Important security note
The browser-side guard is only a navigation/UX control. A visitor can alter browser storage or inspect static HTML/JS. The real protection must remain in Spring Security: all POST, PUT, PATCH, and DELETE endpoints must require `ROLE_ADMIN`, and any sensitive GET endpoint must also be protected. Never rely on hiding admin pages or storing Basic credentials in browser storage as the security boundary. For stronger protection, use a server-side session/token flow rather than long-lived Basic credentials in `sessionStorage`.

## Suggested structure going forward
- `config/`: API base URL and environment configuration
- `frontend/shared/`: reusable auth, API helpers, and shared components
- `frontend/styles/`: page styles
- `frontend/scripts/`: page behavior
- `frontend/pages/`: HTML pages

This archive keeps existing relative paths intact to avoid breaking deployment. Project add/update form markup is still separate because the pages use different POST/PUT requests and different image-loading behavior; consolidating it safely is a follow-up refactor into a shared form module.
