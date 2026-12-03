# APK Build Log Diagnosis

## Build
- Add a super-admin-only “APK Log Diagnosis” page reachable from the admin sidebar.
- Let admins paste build logs or load a local `.log` / `.txt` file, then request an AI diagnosis with concrete, ordered fixes.
- Show actionable results and clear loading, empty, and error states; do not retain submitted logs.

## Secure AI request
- Add a dedicated Edge Function that validates the caller’s JWT and confirms `super_admin` from `public.user_roles` on every request.
- Validate and size-limit log input, call the workspace’s default text model through the AI Gateway SDK on the server, and return a typed diagnosis.
- Keep provider credentials and prompts server-side; never expose or accept client-selected models.

## Verify
- Add focused tests for input validation and super-admin authorization/response parsing where the project’s test setup supports them.
- Run the relevant tests and type/build checks, inspect preview diagnostics, and confirm the page is reachable only through the protected route.
