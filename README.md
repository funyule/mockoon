# Mock server

This repository is a separate project maintained by funyule. It keeps the mock API server, the local desktop/web application, and a container image built from source.

## Requirements

- Node.js 24.12 or newer
- npm
- Docker, for the container image

## Local development

```bash
npm install
npm run build:libs
npm run build:cli
npm run start:cli
```

The demo mock listens on [http://localhost:3000/api/test](http://localhost:3000/api/test).

To run another data file:

```bash
node ./packages/cli/bin/run.js start --data ./path/to/environment.json --port 3000
```

Desktop application:

```bash
npm run build:libs
npm run build:desktop:dev
npm run start:desktop:dev
```

Web application:

```bash
npm run build:libs
npm run build:web:dev:watch
npm run start:web:dev
```

## Container

```bash
docker compose up --build
```

Or:

```bash
docker build -t mockoon-dev:local .
docker run --rm -p 3000:3000 mockoon-dev:local
```

The container serves the demo environment from `examples/demo.json`.

## Tests

```bash
npm run build:libs
npm run build:cli
npm run test:libs
npm run test:cli
npm run test:app:unit
```

## License

MIT. See [LICENSE.md](./LICENSE.md).
