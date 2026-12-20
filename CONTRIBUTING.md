# Contributing

This repository is a server-only mock API. Changes should keep the Docker build and `GET /api/test` demo working.

## Layout

- `packages/cli` — CLI (`start`, `import`, `export`, `validate`, `dockerize`, `mcp`)
- `packages/commons` — shared types and OpenAPI conversion
- `packages/commons-server` — Node.js mock server
- `Dockerfile` / `docker-compose.yml` — supported build and run path
- `examples/demo.json` — demo environment served at `GET /api/test`

There is no desktop app, local GUI, or cloud package in this tree. Root and workspace `package.json` files have no lint, format, or build npm scripts.

## Workflow

1. Create a branch from `main`.
2. Run locally as described in [README.md](./README.md) (Docker Compose first). If you use the host CLI, install with `npm ci` (lockfile) and compile with the `npx tsc` commands listed there — there are no lint, format, or build npm scripts.
3. Check [http://localhost:3000/api/test](http://localhost:3000/api/test).
4. Open a pull request against `main`.
