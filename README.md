# winsec

**Windows security audit CLI (firewall, autoruns, scheduled tasks, services) for AI agents and ops.**

When an AI agent or security operator needs a first-class view of a Windows host's attack surface (enabled firewall rules, autoruns, scheduled tasks, running services), there was no consolidated, agent-friendly audit path.

`winsec` runs security audit categories via PowerShell and returns normalized findings.

## Install

```bash
npm install -g @technothatch/winsec
```

## MCP tools

- `security_audit` — run an audit category and return normalized findings.

## CLI

```bash
winsec audit <firewall|tasks|services|autoruns>
```

## Development

```bash
npm install
npm run build
npm test
npm run test:e2e
```

## License

MIT
