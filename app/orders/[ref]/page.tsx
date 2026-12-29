import { db } from "../../../lib/db";
export const dynamic = "force-dynamic";

export default async function History({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const events = await db.event.findMany({
    where: { reference: ref },
    orderBy: { id: "desc" },
  });
  return (
    <main>
      <h1>History of {ref}</h1>
      {events.length ? (
        <ul>
          {events.map((e) => (
            <li key={e.id}>
              {e.at}, {e.who}: {e.change}
            </li>
          ))}
        </ul>
      ) : (
        <p>No changes made in this app yet.</p>
      )}
    </main>
  );
}
