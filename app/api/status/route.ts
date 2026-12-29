import { db } from "../../../lib/db";
import { TODAY, dueDate } from "../../../lib/rules";

const WORDS: Record<string, string> = {
  RECEIVED: "We have received your order.",
  DOCS_CHECKED: "Your documents have been checked.",
  SUBMITTED:
    "Your application has been submitted and we are waiting for it to be issued.",
  ISSUED: "Your document has been issued and will be delivered next.",
  DELIVERED: "Your document has been delivered.",
  ON_HOLD: "Your order is paused. Please contact our team about the next step.",
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const o = await db.order.findUnique({
    where: {
      reference: String(body?.reference ?? "")
        .trim()
        .toUpperCase(),
    },
  });

  // Same answer for a wrong reference or email, so references cannot be probed.
  if (
    !o ||
    o.email !==
      String(body?.email ?? "")
        .trim()
        .toLowerCase()
  )
    return Response.json(
      { message: "We could not find an order with those details." },
      { status: 404 },
    );

  let timing = "";
  if (o.stage !== "DELIVERED" && o.stage !== "ON_HOLD")
    timing =
      dueDate(o) < TODAY
        ? " It is taking longer than expected."
        : ` We expect to finish by ${dueDate(o)}.`;

  const stage = o.stage === "ON_HOLD" ? o.heldFrom : o.stage;
  return Response.json({ message: WORDS[o.stage] + timing, stage });
}
