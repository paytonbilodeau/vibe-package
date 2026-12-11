export class VibePackageClient {
  readonly baseUrl: string;

  constructor(baseUrl = process.env.VIBE_PACKAGE_URL || "http://127.0.0.1:4174") {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  async request<T>(method: string, pathName: string, body?: unknown): Promise<T> {
    const res = await fetch(`${this.baseUrl}${pathName}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let parsed: unknown;
    try {
      parsed = text ? JSON.parse(text) : {};
    } catch {
      parsed = { raw: text };
    }
    if (!res.ok) {
      throw new Error(`Vibe Package API ${method} ${pathName} failed (${res.status}): ${JSON.stringify(parsed)}`);
    }
    return parsed as T;
  }
}
