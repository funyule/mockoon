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
| [`docker-compose.yml`](./docker-compose.yml) | Local / test container for the demo environment |
| [`examples/demo.json`](./examples/demo.json) | Demo mock environment (`GET /api/test`) |

## Requirements

- Node.js 24.15 or newer, and npm (only if you run the CLI on the host)
- Docker (Compose is the usual local and test path)

Root and workspace `package.json` files have **no** lint, format, or build npm scripts. TypeScript is compiled with `npx tsc` (same commands as the Dockerfile).

## Local development and debugging

### 1. Docker Compose (start here)

From the repository root:

```bash
docker compose up --build
```

- Host port **3000** maps to container port **3000**.
- Compose mounts `examples/demo.json` into the container.
- Demo request: `GET http://localhost:3000/api/test` → body `mock-content-1`.

```bash
curl -fsS http://localhost:3000/api/test
```

The image entrypoint is:

```text
node /app/packages/cli/bin/run.js start --disable-log-to-file
```

Compose then passes `--data /app/examples/demo.json --port 3000`.

Stop the attached session with Ctrl+C, or:

```bash
docker compose down
```

**Debug loop**

| Change | What to run |
| --- | --- |
| `examples/demo.json` only | `docker compose restart` (the file is bind-mounted; the process does not watch it) |
| TypeScript / CLI / server code | `docker compose up --build` |

Logs stay in the Compose terminal. `docker compose logs -f mock` works if you started with `-d`.

### 2. Host CLI (no container)

Use this when you want to step through the compiled CLI on the host. Node **24.15+** is required (`package.json` `engines`).

Install from the lockfile:

```bash
npm ci
```

Compile TypeScript (no `npm run` scripts; this matches the Dockerfile):

```bash
npx tsc -p packages/commons/tsconfig-build.json
npx tsc -p packages/commons/tsconfig-build-cjs.json
npx tsc -p packages/commons-server/tsconfig-build.json
npx tsc -p packages/commons-server/tsconfig-build-cjs.json
cd packages/cli
rm -rf dist
npx tsc -b tsconfig-build.json
npx oclif manifest
cd ../..
```

Start the demo mock on port **3000**:

```bash
node ./packages/cli/bin/run.js start --disable-log-to-file --data ./examples/demo.json --port 3000
```

```bash
curl -fsS http://localhost:3000/api/test
```

Reload on mock-JSON edits (no rebuild):

```bash
node ./packages/cli/bin/run.js start --disable-log-to-file --watch --data ./examples/demo.json --port 3000
```

Stop with Ctrl+C.

**Debug loop**

1. Edit source under `packages/commons`, `packages/commons-server`, or `packages/cli`.
2. Re-run the `npx tsc` / `oclif manifest` steps above (you can skip packages you did not touch; if the CLI changed, run `oclif manifest` again).
3. Stop the running `node ... start` process and start it again.

`packages/cli/bin/run.js` loads compiled output from `packages/cli/dist`. There is no TypeScript watch or `tsx` path in this tree.

## Test environment

Same image as local. Use detached Compose for a test host, or `docker build` / `docker run` if you do not want Compose.

### Compose (detached)

```bash
docker compose up --build -d
docker compose ps
curl -fsS http://localhost:3000/api/test
```

Compose healthcheck is `curl -f http://localhost:3000/api/test` against the container.

Stop and remove the test container:

```bash
docker compose down
```

### `docker build` / `docker run`

```bash
docker build -t mockoon-dev:local .
docker run --rm --name mock-test -p 3000:3000 mockoon-dev:local
```

In another terminal:

```bash
curl -fsS http://localhost:3000/api/test
```

Stop:

```bash
docker stop mock-test
```

(`--rm` deletes the container after it stops.)

### Pass a different mock JSON

The default data file is `examples/demo.json`. Mount your file and replace the image `CMD` (`--data` and `--port`). The entrypoint already includes `start --disable-log-to-file`.

```bash
docker run --rm --name mock-test -p 3000:3000 \
  -v /absolute/path/to/your.json:/data/mock.json:ro \
  mockoon-dev:local \
  --data /data/mock.json --port 3000
```

With Compose, change the host path of the existing volume in `docker-compose.yml` (it already maps a JSON file to `/app/examples/demo.json`) and keep `--data /app/examples/demo.json --port 3000`, or add a matching `--data` path.

### Ports

- **Host mapping** `-p 3000:3000` (Compose: `"3000:3000"`) publishes the container port on the test machine.
- **`--port 3000`** is the listen port inside the container. If you change it, map the same port: `-p 8080:8080` plus `--port 8080`.

Demo JSON also sets `"port": 3000` and `"endpointPrefix": "api"`, so the demo route is always `GET /api/test` unless you change that file.

## CLI

Binary: `packages/cli/bin/run.js`. Host compile steps are in [Local development and debugging](#local-development-and-debugging). Flag details: [`packages/cli/README.md`](./packages/cli/README.md).

- `start` — run one or more mock environments
- `import` — convert an OpenAPI file to a mock environment
- `export` — convert a mock environment to OpenAPI
- `validate` — validate a mock environment file
- `dockerize` — generate a Dockerfile that reuses the local `mockoon-dev:local` image
- `mcp` — start the MCP server

## Author and license

Author: funyule (`funyule@vip.qq.com`).

MIT. Copyright notices for Guillaume Monnet are kept in [`LICENSE.md`](./LICENSE.md) and the package license files.
