export const DOCKER_TEMPLATE = `FROM mockoon-dev:local
{{#filePaths}}
COPY {{{path}}} /data/{{{name}}}
{{/filePaths}}

EXPOSE {{{ports}}}

ENTRYPOINT {{{entrypoint}}}

# Build the repository image first:
# docker build -t mockoon-dev:local .
# Then, from the generated folder:
# docker build -t mockoon-image .
# docker run -p <host_port>:<container_port> mockoon-image
`;
