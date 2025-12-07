"use client";

import { FormEvent, useEffect, useState } from "react";

type LinkRow = {
  code: string;
  target_url: string;
  total_clicks: number;
  last_clicked_at: string | null;
  created_at: string;
};

export default function Home() {
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/links");
      const data = await res.json();
      setLinks(data);
    }
    load();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      new URL(url);
    } catch {
      setError("Please enter a valid URL.");
      return;
    }

    if (code && !/^[A-Za-z0-9]{6,8}$/.test(code)) {
      setError("Code must be 6–8 letters or digits.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create link.");
      } else {
        setSuccess("Link created.");
        setUrl("");
        setCode("");
        setLinks((prev) => [data, ...prev]);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(code: string) {
    if (!confirm(`Delete link ${code}?`)) return;

    try {
      const res = await fetch(`/api/links/${code}`, {
        method: "DELETE",
      });
      if (res.status !== 204) {
        alert("Failed to delete link.");
        return;
      }
      setLinks((prev) => prev.filter((l) => l.code !== code));
    } catch {
      alert("Network error while deleting.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <h1 className="text-2xl font-semibold">TinyLink Dashboard</h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 bg-white p-4 rounded shadow"
        >
          <div>
            <label className="block text-sm font-medium mb-1">Target URL</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Custom code (optional)
            </label>
            <input
              className="w-full border rounded px-3 py-2"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6–8 letters or digits"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-green-600">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create short link"}
          </button>
        </form>

        <div className="bg-white p-4 rounded shadow">
          {links.length === 0 ? (
            <p className="text-sm text-gray-500">No links yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Code</th>
                  <th className="text-left py-2">Target URL</th>
                  <th className="text-left py-2">Clicks</th>
                  <th className="text-left py-2">Last clicked</th>
                  <th className="text-left py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {links.map((l) => (
                  <tr key={l.code} className="border-b">
                    <td className="py-2">{l.code}</td>
                    <td className="py-2 max-w-xs truncate">{l.target_url}</td>
                    <td className="py-2">{l.total_clicks}</td>
                    <td className="py-2">
                      {l.last_clicked_at
                        ? new Date(l.last_clicked_at).toLocaleString()
                        : "-"}
                    </td>
                    <td className="py-2 space-x-2">
                      <button
                        className="text-xs px-2 py-1 rounded border"
                        onClick={() =>
                          navigator.clipboard.writeText(
                            `${window.location.origin}/${l.code}`
                          )
                        }
                      >
                        Copy
                      </button>
                      <a
                        href={`/code/${l.code}`}
                        className="text-xs px-2 py-1 rounded border"
                      >
                        Stats
                      </a>
                      <button
                        className="text-xs px-2 py-1 rounded border text-red-600"
                        onClick={() => handleDelete(l.code)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
