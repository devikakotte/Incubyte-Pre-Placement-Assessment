export default async function globalTeardown(): Promise<void> {
  // Nothing to clean up globally — each test file closes its own
  // database pool connection in its `afterAll`. Kept as an explicit
  // no-op so the intent (and the place to add future cleanup) is clear.
}
