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
2. Install dependencies with `npm install`.
3. Build and run the container with `docker compose up --build`.
4. Check [http://localhost:3000/api/test](http://localhost:3000/api/test).
5. Open a pull request against `main`.
