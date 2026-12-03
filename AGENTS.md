# Architecture Decisions

- Keep system-health routes behind JWT validation and the handler's super-admin role check, but skip legacy session-token binding because the live `user_sessions` schema has no session-token column.
- Scope database reads and writes by owner, super-admin, or explicit publication status, because sign-in alone must never grant cross-user access.