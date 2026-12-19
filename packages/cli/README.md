# CLI

Run a mock API from a data file:

```bash
npm install
npm run build:libs
npm run build:cli
node ./packages/cli/bin/run.js start --data ./examples/demo.json --port 3000
```

Commands:

- `start` — run one or more mock APIs
- `import` — convert an OpenAPI file to a mock environment
- `export` — convert a mock environment to OpenAPI
- `validate` — validate a mock environment file
- `dockerize` — generate a Dockerfile that reuses the local container image
- `mcp` — start the MCP server

Build the repository container from the root `Dockerfile`.
