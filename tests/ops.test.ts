import { describe, it, expect, vi, beforeEach } from "vitest";

const spawnMock = vi.fn();

vi.mock("node:child_process", () => ({
  spawn: (...args: unknown[]) => spawnMock(...args),
}));

import { audit } from "../src/ops.js";

function makeFakeChild(opts: { stdout: string; stderr: string; exitCode: number }) {
  const listeners: Record<string, (...args: unknown[]) => void> = {};
  const child: unknown = {
    stdout: {
      on: (_ev: string, cb: (d: Buffer) => void) => cb(Buffer.from(opts.stdout, "utf8")),
    },
    stderr: {
      on: (_ev: string, cb: (d: Buffer) => void) => cb(Buffer.from(opts.stderr, "utf8")),
    },
    on: (ev: string, cb: (...args: unknown[]) => void) => {
      listeners[ev] = cb;
    },
    stdin: { write: vi.fn(), end: vi.fn() },
  };
  queueMicrotask(() => {
    listeners["close"]?.(opts.exitCode);
  });
  return child;
}

describe("winsec ops", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    ["firewall", '[{"DisplayName":"BlockAll","Direction":"Inbound","Action":"Block","Enabled":true}]'],
    ["tasks", '[{"TaskName":"Updater","State":"Running"}]'],
    ["services", '[{"Name":"Spooler","DisplayName":"Print Spooler","Status":"Running"}]'],
    ["autoruns", '["Foo=bar"]'],
  ])("audit returns findings for %s", async (category, stdout) => {
    spawnMock.mockImplementation(() => makeFakeChild({ stdout, stderr: "", exitCode: 0 }));
    const res = await audit(category);
    expect(res.category).toBe(category);
    expect(res.findings).toHaveLength(1);
  });

  it("audit returns empty findings for empty output", async () => {
    spawnMock.mockImplementation(() => makeFakeChild({ stdout: "[]", stderr: "", exitCode: 0 }));
    const res = await audit("services");
    expect(res.findings).toHaveLength(0);
  });

  it("audit throws for unknown category", async () => {
    await expect(audit("bogus")).rejects.toThrow(/unknown audit category/);
  });
});
