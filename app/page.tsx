import Actions from "./Actions";
import { db } from "../lib/db";

import { STAGES, TODAY, dueDate, flag, nextStep, slack,why } from "../lib/rules";

export const dynamic = "force-dynamic"; // always read fresh data

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string; flag?: string; view?: string }>;
}) {
  const q = await searchParams;
  const all = await db.order.findMany({ orderBy: { reference: "asc" } });
  const key = (o: (typeof all)[number]) =>
    `${o.email}|${o.service}|${o.receivedOn}`;
  const top = q.view === "top";
  let rows = all.filter(
    (o) => (!q.stage || o.stage === q.stage) && (!q.flag || flag(o) === q.flag),
  );
  if (top)
    rows = all
      .filter((o) => o.stage !== "DELIVERED")
      .sort(
        (a, b) => slack(a) - slack(b) || a.reference.localeCompare(b.reference),
      )
      .slice(0, 10);

  return (
    <main>
      <h1>{top ? "Work on these 10" : "Orders"}</h1>
      <p>
        Today is {TODAY}.{" "}
        <a href={top ? "/" : "/?view=top"}>
          {top ? "Show all orders" : "Pick my 10"}
        </a>
      </p>
      <div className="stats">
        <a href="/">
          <strong>{all.filter((o) => o.stage !== "DELIVERED").length}</strong>
          Open
        </a>
        <a href="/?flag=LATE">
          <strong>{all.filter((o) => flag(o) === "LATE").length}</strong>Late
        </a>
        <a href="/?flag=AT_RISK">
          <strong>{all.filter((o) => flag(o) === "AT_RISK").length}</strong>At
          risk
        </a>
        <a href="/?stage=ON_HOLD">
          <strong>{all.filter((o) => o.stage === "ON_HOLD").length}</strong>On
          hold
        </a>
      </div>
      <form>
        <select name="stage" defaultValue={q.stage ?? ""}>
          <option value="">All stages</option>
          {[...STAGES, "ON_HOLD"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>{" "}
        <select name="flag" defaultValue={q.flag ?? ""}>
          <option value="">Any urgency</option>
          <option value="LATE">Late</option>
          <option value="AT_RISK">At risk</option>
        </select>{" "}
        <button>Filter</button>
      </form>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Stage</th>
              <th>Due</th>
              <th>Needed by</th>
              <th>Status</th>
              {top && <th>Why / do next</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.reference}>
                <td>
                  <a href={`/orders/${o.reference}`}>{o.reference}</a>{" "}
                  {o.customerName}
                  {all.filter((x) => key(x) === key(o)).length > 1 && (
                    <div>Possible duplicate</div>
                  )}
                </td>
                <td>
                  {o.stage}
                  {o.stage === "ON_HOLD" && (
                    <div>{o.holdReason ?? "No reason recorded"}</div>
                  )}
                </td>
                <td>{dueDate(o)}</td>
                <td>{o.neededBy}</td>
                <td>
                  {flag(o) && (
                    <span className={flag(o)!}>
                      {flag(o)!.replace("_", " ")}
                    </span>
                  )}
                </td>
                {top && (
                  <td>
                    {why(o)}. {nextStep(o.stage)} ({slack(o)} spare days)
                  </td>
                )}
                <td>
                  <Actions reference={o.reference} stage={o.stage} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p>No orders match. Choose "All stages" and "Any urgency".</p>
      )}
      <a
        href="/assistant"
        className="chat"
        aria-label="Open order assistant"
        title="Order assistant"
      >
        💬
      </a>
    </main>
  );
}
