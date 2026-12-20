# Mock server

This repository is a separate project maintained by funyule. It provides a mock API server and a container image built from source.

## Requirements

- Node.js 24.15 or newer
- npm
- Docker, for the container image

## Container

```bash
docker compose up --build
```

Or:

```bash
docker build -t mockoon-dev:local .
docker run --rm -p 3000:3000 mockoon-dev:local
```

The container serves the demo environment from `examples/demo.json`. The demo mock listens on [http://localhost:3000/api/test](http://localhost:3000/api/test).

## License

MIT. See [LICENSE.md](./LICENSE.md).
