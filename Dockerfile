FROM node:24-bookworm-slim AS build

WORKDIR /src

COPY package.json package-lock.json .npmrc tsconfig.json ./
COPY packages ./packages

RUN npm ci
RUN npx tsc -p packages/commons/tsconfig-build.json \
  && npx tsc -p packages/commons/tsconfig-build-cjs.json \
  && npx tsc -p packages/commons-server/tsconfig-build.json \
  && npx tsc -p packages/commons-server/tsconfig-build-cjs.json
RUN cd packages/cli \
  && rm -rf dist \
  && npx tsc -b tsconfig-build.json \
  && npx oclif manifest
RUN npm prune --omit=dev

FROM node:24-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl tzdata \
  && rm -rf /var/lib/apt/lists/* \
  && useradd --create-home --shell /bin/sh mockoon

WORKDIR /app

COPY --from=build /src/package.json /src/package-lock.json /src/.npmrc ./
COPY --from=build /src/node_modules ./node_modules
COPY --from=build /src/packages/commons ./packages/commons
COPY --from=build /src/packages/commons-server ./packages/commons-server
COPY --from=build /src/packages/cli ./packages/cli
COPY examples ./examples

RUN chown -R mockoon:mockoon /app
USER mockoon

EXPOSE 3000

ENTRYPOINT ["node", "/app/packages/cli/bin/run.js", "start", "--disable-log-to-file"]
CMD ["--data", "/app/examples/demo.json", "--port", "3000"]
