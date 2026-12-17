![Manche MCP](assets/banner.svg)

# Manche MCP

Experimental MCP stdio server implementing a subset of protocol version `2025-03-26`. It exposes `inspect_snapshot`, `reverse_impact`, and `diff_snapshots` for caller-supplied data. No remote endpoints, transaction signing, prompts, resources, or live chain access.

## Configure a compatible MCP client

```json
{"mcpServers":{"manche":{"command":"node","args":["/absolute/path/to/mcp/src/index.mjs"]}}}
```

Start manually with `node src/index.mjs`; communicate using newline-delimited JSON-RPC. Client interoperability and newer protocol versions have not been verified.

## Development

Node.js 22+. No external packages.

```sh
git clone https://github.com/manchesystems/mcp.git
cd mcp
npm test
```

## Layout

- `src/`: entrypoint and implementation
- `vendor/`: pinned Core implementation and license
- `examples/`: synthetic snapshot fixture
- `test/`: unit tests

## Status

Local experimental baseline; production Robinhood Chain integration is planned, not established.

[Architecture](https://github.com/manchesystems/docs) · [Ecosystem](https://github.com/manchesystems) · [Website](https://manchesystems.pro) · [X](https://x.com/MancheSystemsHQ)

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [License](LICENSE)
