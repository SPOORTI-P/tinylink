import { NextResponse } from "next/server";
import sql from "@/lib/db";

type Context = { params: Promise<{ code: string }> };

export async function GET(_req: Request, context: Context) {
  const { code } = await context.params;

  const rows = await sql`
    SELECT code, target_url, total_clicks, last_clicked_at, created_at
    FROM links
    WHERE code = ${code}
  `;

  if (rows.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(rows[0], { status: 200 });
}

export async function DELETE(_req: Request, context: Context) {
  const { code } = await context.params;

  await sql`
    DELETE FROM links
    WHERE code = ${code}
  `;

  return new NextResponse(null, { status: 204 });
}
