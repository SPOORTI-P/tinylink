import { NextResponse } from "next/server";
import sql from "@/lib/db";

function isValidCode(code: string) {
  return /^[A-Za-z0-9]{6,8}$/.test(code);
}

function generateCode() {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

export async function POST(request: Request) {
  const { url, code: customCode } = await request.json();

  try {
    new URL(url);
  } catch {
    return NextResponse.json(
      { error: "Invalid URL" },
      { status: 400 }
    );
  }

  let code = customCode && customCode.trim();
  if (code && !isValidCode(code)) {
    return NextResponse.json(
      { error: "Code must be 6–8 letters or digits" },
      { status: 400 }
    );
  }
  if (!code) {
    code = generateCode();
  }

  const existing = await sql`
    SELECT code FROM links WHERE code = ${code}
  `;
  if (existing.length > 0) {
    return NextResponse.json(
      { error: "Code already exists" },
      { status: 409 }
    );
  }

  await sql`
    INSERT INTO links (code, target_url)
    VALUES (${code}, ${url})
  `;

  return NextResponse.json(
    { code, url },
    { status: 201 }
  );
}

export async function GET() {
  const rows = await sql`
    SELECT code, target_url, total_clicks, last_clicked_at, created_at
    FROM links
    ORDER BY created_at DESC
  `;
  return NextResponse.json(rows, { status: 200 });
}
