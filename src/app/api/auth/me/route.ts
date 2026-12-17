import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const name = String(body.name || user.name).trim();
  const phone = String(body.phone ?? user.phone).trim();
  const city = String(body.city ?? user.city).trim();
  const address = String(body.address ?? user.address).trim();

  const db = getDb();
  db.prepare(
    "UPDATE users SET name = ?, phone = ?, city = ?, address = ? WHERE id = ?"
  ).run(name, phone, city, address, user.id);

  const updated = db
    .prepare(
      "SELECT id, name, email, role, phone, city, address, created_at FROM users WHERE id = ?"
    )
    .get(user.id);

  return NextResponse.json({ user: updated });
}
