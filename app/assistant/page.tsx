import { db } from "../../lib/db";
import { dueDate, flag, slack, why } from "../../lib/rules";

export const dynamic = "force-dynamic";

export default async function Assistant({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const q = ((await searchParams).q ?? "").trim().toLowerCase();
  const orders = await db.order.findMany({ orderBy: { reference: "asc" } });
  const ref = q.match(/pt-\d+/)?.[0].toUpperCase();

  let title = "Try: late, at risk, on hold, priority, or PT-1001";
  let found: typeof orders = [];

  if (ref) {
    found = orders.filter((o) => o.reference === ref);
    title = found.length ? `Details for ${ref}` : `No order ${ref}`;
  } else if (/risk/.test(q)) {
    found = orders.filter((o) => flag(o) === "AT_RISK");
    title = `${found.length} at-risk order(s)`;
  } else if (/late|overdue/.test(q)) {
    found = orders.filter((o) => flag(o) === "LATE");
    title = `${found.length} late order(s)`;
  } else if (/hold/.test(q)) {
    found = orders.filter((o) => o.stage === "ON_HOLD");
    title = `${found.length} order(s) on hold`;
  } else if (/priority|urgent|today|first/.test(q)) {
    found = orders
      .filter((o) => o.stage !== "DELIVERED")
      .sort((a, b) => slack(a) - slack(b))
      .slice(0, 5);
    title = "Start with these";
  }

  return (
    <main>
      <h1>Order assistant</h1>
      <form>
        <input name="q" defaultValue={q} placeholder="Which orders are late?" />{" "}
        <button>Ask</button>
      </form>
      <p>{title}</p>
      <ul>
        {found.map((o) => (
          <li key={o.reference}>
            {o.reference}: {o.stage}, due {dueDate(o)}.
            {o.stage !== "DELIVERED" && ` ${why(o)}.`}
          </li>
        ))}
      </ul>
    </main>
  );
}
