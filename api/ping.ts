// Deployment diagnostic: proves the Node runtime answers requests without any
// imports, so a failure here means the runtime, not the app bundle.
export function GET(): Response {
  return Response.json({ pong: true, node: process.version })
}
