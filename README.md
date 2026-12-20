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

- Node.js 24.15 or newer, and npm (required for the host CLI and for IntelliJ IDEA / JetBrains)
- Docker (optional; Compose is the usual container path if you have it)

Root and workspace `package.json` files have **no** lint, format, or build npm scripts. TypeScript is compiled with `npx tsc` (same commands as the Dockerfile).

## Local development and debugging

If you have **no Docker and no Compose**, skip section 1. Use the host CLI (section 2) or IntelliJ IDEA / JetBrains (section 3). Both compile with `npx tsc` (no `npm run build` scripts) and start `packages/cli/bin/run.js`.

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

### 3. IntelliJ IDEA / JetBrains (host only, no Docker)

Use this when you develop on the host inside a JetBrains IDE and do not run Compose. Same commands as the [Dockerfile](./Dockerfile) and section 2: **Node.js 24.15+**, `npm ci`, `npx tsc`, then `node packages/cli/bin/run.js start …`. There are **no** npm `build` / `start` scripts.

Works in **IntelliJ IDEA Ultimate**, **WebStorm**, and other JetBrains IDEs with the **Node.js** plugin (Settings / 设置 → Plugins). IntelliJ IDEA **Community** has no Node.js run configurations; use the Terminal tool window with section 2.

#### Node runtime (interpreter)

1. Open the repository root as the project (File → Open on the folder that contains `package.json` and `packages/`).
2. Settings / 设置 (`Ctrl+Alt+S`) → Languages & Frameworks / 语言和框架 → **Node.js**.
3. **Node runtime** (Node interpreter): pick **Node.js 24.15 or newer**. Confirm with `node -v` in the IDE Terminal. `package.json` `engines` is `>=24.15.0`.
4. Package manager: **npm** (the one that ships with that Node install is fine).
5. Apply. New npm / Node.js run configurations then use this runtime.

#### Install: npm tool window or Terminal

This repo has **no** `scripts` in `package.json`, so the **npm** tool window will not list `build` or `start`. Install from the lockfile once:

- **Terminal** (`Alt+F12`) at the repo root:

  ```bash
  npm ci
  ```

- Or **Run | Edit Configurations** → **+** → **npm**:
  - Command: `ci` (not `run`, not `install`)
  - Working directory / 工作目录: repository root
  - Package manager: project npm

Do not use `npm install` if you want the lockfile to be the source of truth. Re-run `npm ci` after `package-lock.json` changes.

#### Compile TypeScript (`npx tsc`, same as the Dockerfile)

There is no `npm run build`. Compile with the Dockerfile sequence (four library projects, then CLI `tsc -b` and `oclif manifest`):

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

Run that in the IDE **Terminal**, or attach it to the start configuration:

| Approach | How |
| --- | --- |
| **Before launch** (recommended) | Create a **Shell Script** run configuration (name e.g. `compile`) whose working directory is the repo root and whose script is the block above. On the **Node.js** start configuration: Modify options → **Before launch** / 启动前 → **Run Another Configuration** → `compile`. |
| **Manual** | Run the block in the Terminal, then Run/Debug start. After TypeScript edits, compile again. |
| **npm `exec`** | An **npm** configuration with Command `exec` and arguments `tsc -p packages/commons/tsconfig-build.json` only covers **one** `tsconfig`. You would need several such configs (plus CLI `tsc -b` and `npx oclif manifest`). A single Shell Script is simpler. |

On Windows, set the Shell Script interpreter to Git Bash (or WSL), or paste the same commands into the IDE Terminal. PowerShell does not treat `rm -rf` the same way as the Dockerfile.

Do **not** rely on Before launch → **Compile TypeScript** (IDEA’s built-in compiler) as a substitute. It does not run this multi-`tsconfig` sequence and does not run `oclif manifest`. This tree has no `tsx` / `ts-node` path; do not point the Node runtime at those.

#### Start: Node.js run configuration (not npm)

Create **Run | Edit Configurations** → **+** → **Node.js** (not **npm**). An npm configuration would look for a `start` script, and there is none.

| Field (English / 中文) | Value |
| --- | --- |
| Name | e.g. `mockoon start` |
| Node runtime / Node 运行时 | Project Node.js 24.15+ |
| Node parameters / Node 参数 | leave empty (optional: `--enable-source-maps` for TypeScript frames in process stdout; the debugger does not need it) |
| Working directory / 工作目录 | **repository root** (the folder with `package.json` and `examples/`). Required: `--data examples/demo.json` is resolved from `cwd`, not from `packages/cli`. |
| JavaScript file / JavaScript 文件 | `packages/cli/bin/run.js` |
| Application parameters / 应用程序参数 | `start --data examples/demo.json --port 3000` |
| Environment variables / 环境变量 | **none required.** `packages/cli/bin/run.js` sets `NODE_ENV=production`. Optional: `MOCKOON_ADMIN_API_TOKEN` / `MOCKOON_ADMIN_API_CORS_ORIGIN` only if you use the admin API. |

Optional extra flag (same as the image entrypoint): add `--disable-log-to-file` so logs stay in the Run / Debug console instead of `~/.mockoon-cli/logs/`.

Working directory must stay the **repo root**. If you set it to `packages/cli`, `examples/demo.json` will not be found unless you pass an absolute `--data` path.

Click **Run** (`Shift+F10`). Verify:

```bash
curl -fsS http://localhost:3000/api/test
```

Expected body: `mock-content-1`. Browser: [http://localhost:3000/api/test](http://localhost:3000/api/test).

**npm vs Node.js (this repo)**

| Goal | Configuration type | Why |
| --- | --- | --- |
| `npm ci` | **npm**, Command `ci` | Valid npm command; not a script name |
| `npx tsc` / `oclif manifest` | **Shell Script** (or several npm `exec`) | No `build` script |
| `node …/run.js start …` | **Node.js** | No `start` script; this is a Node process |

#### Debug

Root [`tsconfig.json`](./tsconfig.json) sets `"sourceMap": true`. Package `tsconfig-build*.json` files extend that, so `npx tsc` emits `.js` **and** `.js.map` under:

- `packages/commons/dist/esm` and `packages/commons/dist/cjs`
- `packages/commons-server/dist/esm` and `packages/commons-server/dist/cjs`
- `packages/cli/dist`

`packages/cli/bin/run.js` is a small JavaScript launcher (no source map). It loads compiled code from `packages/cli/dist` (oclif `commands` / `hooks`).

1. Start with **Debug** (`Shift+F9`) on the Node.js configuration, not Run.
2. **TypeScript breakpoints** in `packages/*/src` can bind because maps exist. The Node.js debugger uses those `.js.map` files; you do not need `tsx`.
3. If a `.ts` breakpoint stays unbound (hollow icon), set it on the compiled **JavaScript in `dist`** (same path under `outDir`). That always hits.
4. Optional `NODE_OPTIONS=--enable-source-maps` or Node parameter `--enable-source-maps` only affects stack traces printed by Node itself.

#### Restart after `tsc`

The running `node` process does **not** reload `dist`. After you change TypeScript:

1. Stop the Run/Debug session.
2. Re-run the compile sequence (Before launch does this if you attached `compile`). If you only changed CLI sources, `packages/cli` `tsc -b` + `npx oclif manifest` is enough; if you changed commons / commons-server, compile those first.
3. Start (or Debug) again.

JSON-only edits to `examples/demo.json` also need a process restart unless you add `--watch` to Application parameters (`start --watch --data examples/demo.json --port 3000`). `--watch` does not pick up TypeScript changes.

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
