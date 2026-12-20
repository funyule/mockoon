# CLI

CLI for running mock APIs from this repository. Prefer Docker Compose from the repo root (see the root [`README.md`](../../README.md)). The image is built from the root [`Dockerfile`](../../Dockerfile). Host compile is `npx tsc` plus `npx oclif manifest` as listed in that README — there are no CLI npm scripts.

Author: funyule (`funyule@vip.qq.com`). Homepage: [https://github.com/funyule/mockoon](https://github.com/funyule/mockoon).

## Container entrypoint

The image starts:

```bash
node ./packages/cli/bin/run.js start --data ./examples/demo.json --port 3000
```

Demo route: `GET /api/test`.

## Commands

Binary: `packages/cli/bin/run.js` (`mockoon-cli` if installed from this workspace).

### `start`

Run one or more mock environment files.

```bash
node ./packages/cli/bin/run.js start --data ./examples/demo.json --port 3000
```

Useful flags:

- `--data` / `-d` — path or URL to one or more environment JSON files
- `--port` / `-p` — override listen port(s)
- `--hostname` / `-l` — listen hostname(s)
- `--watch` — reload when data files change
- `--disable-log-to-file` / `-X` — log only to stdout and stderr (used by the container)
- `--faker-locale` / `-c` — Faker locale (default `en`; examples: `en`, `en_GB`, `zh_CN`)
- `--faker-seed` / `-s` — Faker seed

### `import`

Convert an OpenAPI (Swagger v2 / OpenAPI v3) file to a mock environment JSON file.

### `export`

Convert a mock environment JSON file to OpenAPI v3 (`json` or `yaml`).

### `validate`

Validate one or more mock environment files.

### `dockerize`

Generate a Dockerfile that copies environment files and reuses the local `mockoon-dev:local` image. Build that image from the repository root first:

```bash
docker build -t mockoon-dev:local .
```

### `mcp`

Start the MCP server for mock environment files.

## Faker.js options

`--faker-locale` must be a locale from `@faker-js/faker` that this server lists internally (for example `en`, `en_GB`, `zh_CN`). `--faker-seed` sets a numeric seed so generated values stay stable across requests.
