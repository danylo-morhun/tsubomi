import { startTestServer } from '../tests/support/server'

export default async function globalSetup() {
  const server = await startTestServer(3398)
  return server.stop
}
