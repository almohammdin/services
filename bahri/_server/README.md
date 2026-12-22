# Bahri cloud service

Use a dedicated Supabase project for the restaurant. Keep account identities, passwords, invite codes and any privileged keys out of this repository. The browser needs only the project URL and a publishable key. The local demo and its PIN have no database privileges.

## Deployment

1. Inspect the destination and confirm it is a fresh Bahri project. Apply `01-members.sql` and `02-periods.sql` in a transaction. The private schema must not be exposed through the Data API. RPC functions run with invoker privileges and only the service role can call them.
2. On the empty project run `check.sql`. The self-check runs in a transaction and ends with a rollback. Review the database advisors and the grants. Do not run the empty-database test after onboarding.
3. Deploy `index.ts` as the `bahri` Edge Function. It handles authentication internally. Set the gateway option `verify_jwt = false` for this function so the initial invitation can be redeemed before the first signed-in session. The function checks the single-use token for activation and verifies the bearer token with Supabase Auth for every other action. The server derives the actor from that session and checks the live role on each request.
4. Seed individually authorized invitations privately in `bahri_private.seats` for initially vacant roles. Use a fresh 32-byte random, hex-encoded code for every invitation. Store only its SHA-256 hex digest, the normalized approved email and the expiry. Never put invitation links or addresses in the repository. Deliver the initial code privately. Later invitations can be generated from the account screen. A user must supply the assigned email and private invitation to set a password. The app does not send emails.
5. Verify activation, correct access by role, denied access without authorization, the review cycle and revocation with test accounts in an isolated environment. Set the endpoint and publishable key in `../connection.js` and restrict the connection origin in the page security policy. Only deploy the cloud-enabled frontend after checking the backend.

## Data flow

- Authenticated sessions live in memory. Closing, locking or reloading the screen requires signing in again.
- Changes have revision checks. The client fetches a fresh snapshot every 20 seconds while visible and on focus. An update never replaces an open edit. The server refuses a stale save.
- The owner controls targets, incentive limits, weights, approvals and optional read delegation to the host. Only the manager records results and submits them. The host can administer access but cannot change operational data.
- Monthly and annual targets remain independent. Annual automatic results come from monthly observations. The final year requires 12 closed months and all required annual-only results. Reopen the year before reopening any underlying month.
- Historical versions are held in the private audit table. The account UI shows a list of recent actions. No demo observations are imported.
