import { db } from "../../../../lib/db";
import { TODAY, transition } from "../../../../lib/rules";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ ref: string }> },
) {
  const { ref } = await params;
  const body = await req.json().catch(() => null);
  const who = String(body?.who ?? "").trim();
  if (!who || !["advance", "hold", "resume"].includes(body?.action))
    return Response.json(
      { error: "Enter your name and a valid action" },
      { status: 400 },
    );

  const order = await db.order.findUnique({ where: { reference: ref } });
  if (!order) return Response.json({ error: "No such order" }, { status: 404 });
  const stale = Response.json(
    { error: "Order changed. Reload and try again" },
    { status: 409 },
  );
  if (body.expected !== order.stage) return stale;

  let next;
  try {
    next = transition(order, body.action, String(body.reason ?? ""));
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 422 });
  }

  const ok = await db.$transaction(async (tx) => {
    // Matching on the old stage stops two clicks moving an order twice.
    const { count } = await tx.order.updateMany({
      where: { reference: ref, stage: order.stage },
      data: { ...next, stageSince: TODAY },
    });
    if (!count) return false;
    await tx.event.create({
      data: {
        reference: ref,
        who,
        change: `${order.stage} to ${next.stage}${next.holdReason ? `: ${next.holdReason}` : ""}`,
        at: `${TODAY} ${new Date().toTimeString().slice(0, 8)}`,
      },
    });
    return true;
  });
  return ok ? Response.json({ ok }) : stale;
}
