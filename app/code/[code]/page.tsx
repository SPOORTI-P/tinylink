"use client";

import { useEffect, useState } from "react";

type LinkStats = {
  code: string;
  target_url: string;
  total_clicks: number;
  last_clicked_at: string | null;
  created_at: string;
};

type PageProps = {
  params: Promise<{ code: string }>;
};

export default function CodeStatsPage(props: PageProps) {
  const [stats, setStats] = useState<LinkStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");

  useEffect(() => {
    async function load() {
      const { code } = await props.params;
      setCode(code);
      try {
        const res = await fetch(`/api/links/${code}`);
        if (res.status === 404) {
          setError("Link not found.");
          setLoading(false);
          return;
        }
        const data = await res.json();
        setStats(data);
      } catch {
        setError("Failed to load stats.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [props.params]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-red-600">{error}</p>
      </main>
    );
  }

  if (!stats) {
    return null;
  }

  const shortUrl = `${window.location.origin}/${stats.code}`;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Link stats</h1>

        <div className="bg-white p-4 rounded shadow space-y-2">
          <div>
            <div className="text-sm text-gray-500">Short URL</div>
            <div className="font-mono text-sm">{shortUrl}</div>
          </div>

          <div>
            <div className="text-sm text-gray-500">Target URL</div>
            <div className="font-mono text-sm break-all">
              {stats.target_url}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <div className="text-sm text-gray-500">Total clicks</div>
              <div className="text-lg font-semibold">
                {stats.total_clicks}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Created at</div>
              <div className="text-sm">
                {new Date(stats.created_at).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Last clicked</div>
              <div className="text-sm">
                {stats.last_clicked_at
                  ? new Date(stats.last_clicked_at).toLocaleString()
                  : "-"}
              </div>
            </div>
          </div>
        </div>

        <a href="/" className="text-sm text-blue-600 underline">
          Back to dashboard
        </a>
      </div>
    </main>
  );
}
