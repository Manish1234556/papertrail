import { readFileSync } from "node:fs";
import { db } from "../lib/db";

async function main() {
  if (await db.order.count()) return; // never overwrite the team's changes
  const rows = JSON.parse(readFileSync("orders.json", "utf8"));
  for (const r of rows)
    await db.order.create({
      data: { ...r, email: r.email.trim().toLowerCase() },
    });
}
main().finally(() => db.$disconnect());
