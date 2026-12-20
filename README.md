# Mock API server

A **server-only** mock API maintained by [funyule](https://github.com/funyule) (`funyule@vip.qq.com`). It is built from this repository and deployed with Docker. There is no desktop app, local GUI, or hosted cloud product.

Homepage: [https://github.com/funyule/mockoon](https://github.com/funyule/mockoon)

## What this repository contains

| Path | Role |
| --- | --- |
| [`packages/cli`](./packages/cli) | CLI that starts mock APIs and converts OpenAPI files |
| [`packages/commons`](./packages/commons) | Shared types, schema, migrations, and OpenAPI conversion |
| [`packages/commons-server`](./packages/commons-server) | Node.js HTTP mock server used by the CLI |
| [`Dockerfile`](./Dockerfile) | Multi-stage image that compiles the workspaces and runs the CLI |
| [`docker-compose.yml`](./docker-compose.yml) | Local container for the demo environment |
| [`examples/demo.json`](./examples/demo.json) | Demo mock environment (`GET /api/test`) |

## Requirements

- Node.js 24.15 or newer, and npm (for local installs)
- Docker (for the supported build and deploy path)

Root `package.json` has no lint, format, or build npm scripts. The container image compiles TypeScript during `docker build`.

## Run with Docker

```bash
docker compose up --build
```

Or:

```bash
docker build -t mockoon-dev:local .
docker run --rm -p 3000:3000 mockoon-dev:local
```

The image starts:

```bash
node ./packages/cli/bin/run.js start --data ./examples/demo.json --port 3000
```

The demo mock listens on [http://localhost:3000/api/test](http://localhost:3000/api/test) and returns `mock-content-1`.

## CLI

Inside the container, or after a local `npm ci` and TypeScript build, the CLI binary is `packages/cli/bin/run.js`:

- `start` — run one or more mock environments
- `import` — convert an OpenAPI file to a mock environment
- `export` — convert a mock environment to OpenAPI
- `validate` — validate a mock environment file
- `dockerize` — generate a Dockerfile that reuses the local `mockoon-dev:local` image
- `mcp` — start the MCP server

See [`packages/cli/README.md`](./packages/cli/README.md).

## Author and license

Author: funyule (`funyule@vip.qq.com`).

MIT. Copyright notices for Guillaume Monnet are kept in [`LICENSE.md`](./LICENSE.md) and the package license files.
