# Aura Bank frontend

This React dashboard is a simulated bank. Use invented identities and test passwords only.

Start the Spring backend as described in the [project guide](../README.md). With Node 22.12+ and npm, run `npm ci` then `npm run dev`. Vite forwards `/api` to port 8080 on the local machine.

Run `npm run lint` and `npm run build` before deploying. Serve `dist/` over HTTPS and route `/api/*` on that same origin to Spring, preserving the path, session cookie, and CSRF header. The frontend needs no secrets.

Register a fictional customer, sign in, open an account, and test deposits and withdrawals. Transfer to a second test account by entering its number. Reload to check the session, sign out, then verify the customer view has no administrator controls after signing back in.

## Automated proxy check

After packaging the backend with Maven and building this frontend, run `node smoke.mjs` here with Java 17 on PATH (or set `JAVA` to its executable path). Keep local ports 18081 and 14173 free. The script starts the demo JAR with an in-memory H2 database, serves the build via Vite preview, exercises registration, login, authorization, deposits, withdrawals, transaction history and logout via HTTP, then shuts both servers down. This does not automate browser interactions.
