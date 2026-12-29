import Actions from "./Actions";
import { db } from "../lib/db";
import { STAGES, TODAY, dueDate, flag } from "../lib/rules";

export const dynamic = "force-dynamic"; // always read fresh data

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string; flag?: string }>;
}) {
  const q = await searchParams;
  const all = await db.order.findMany({ orderBy: { reference: "asc" } });
  const key = (o: (typeof all)[number]) =>
    `${o.email}|${o.service}|${o.receivedOn}`;
  const rows = all.filter(
    (o) => (!q.stage || o.stage === q.stage) && (!q.flag || flag(o) === q.flag),
  );

  return (
    <main>
      <h1>Orders</h1>
      <p>Today is {TODAY}.</p>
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
                <td className={flag(o) ?? ""}>{flag(o)?.replace("_", " ")}</td>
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
    </main>
  );
}
