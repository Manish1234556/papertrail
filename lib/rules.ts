export const TODAY = "2027-01-11"; // change "today" here

export const STAGES = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];
export const TARGETS: Record<string, number> = {
  POLICE_CERT: 10,
  APOSTILLE: 7,
  FINGERPRINT: 3,
};

export type State = {
  stage: string;
  heldFrom: string | null;
  holdReason: string | null;
};
export type Order = State & {
  service: string;
  receivedOn: string;
  neededBy: string | null;
};
export type Action = "advance" | "hold" | "resume";

const nextDay = (d: string) =>
  new Date(Date.parse(d) + 86_400_000).toISOString().slice(0, 10);
const isWorkday = (d: string) => ![0, 6].includes(new Date(d).getUTCDay()); // 0 Sun, 6 Sat

export function addWorkingDays(from: string, n: number) {
  let d = from;
  while (n > 0) {
    d = nextDay(d);
    if (isWorkday(d)) n--;
  }
  return d;
}

export const dueDate = (o: Order) =>
  addWorkingDays(o.receivedOn, TARGETS[o.service]);

export function flag(o: Order, today = TODAY): "LATE" | "AT_RISK" | null {
  if (o.stage === "DELIVERED") return null;
  const due = dueDate(o);
  if (due < today) return "LATE";
  return due <= addWorkingDays(today, 2) ? "AT_RISK" : null;
}

export function transition(s: State, action: Action, reason = ""): State {
  if (s.stage === "DELIVERED")
    throw new Error("Delivered orders cannot change");
  const held = s.stage === "ON_HOLD";

  if (action === "advance" && !held)
    return {
      stage: STAGES[STAGES.indexOf(s.stage) + 1],
      heldFrom: null,
      holdReason: null,
    };

  if (action === "hold" && !held) {
    if (!reason.trim()) throw new Error("A hold needs a reason");
    return { stage: "ON_HOLD", heldFrom: s.stage, holdReason: reason.trim() };
  }

  if (action === "resume" && held && s.heldFrom)
    return { stage: s.heldFrom, heldFrom: null, holdReason: null };

  throw new Error(`Cannot ${action} an order that is ${s.stage}`);
}
/** Working days from a to b; negative if b is before a. */
export function workingDaysBetween(a: string, b: string): number {
  if (b < a) return -workingDaysBetween(b, a);
  let n = 0;
  for (let d = a; d < b; ) {
    d = nextDay(d);
    if (isWorkday(d)) n++;
  }
  return n;
}

/** Spare working days: days to the earliest deadline minus steps left. */
export function slack(o: Order, today = TODAY) {
  const due = dueDate(o);
  const deadline = o.neededBy && o.neededBy < due ? o.neededBy : due;
  const stage = o.stage === "ON_HOLD" ? o.heldFrom! : o.stage;
  return (
    workingDaysBetween(today, deadline) -
    (STAGES.length - 1 - STAGES.indexOf(stage))
  );
}

export const nextStep = (stage: string) =>
  ({
    RECEIVED: "Check documents",
    DOCS_CHECKED: "Submit",
    SUBMITTED: "Chase the authority",
    ISSUED: "Deliver",
    ON_HOLD: "Resolve the hold",
  })[stage] ?? "";

export function why(o: Order, today = TODAY) {
  const due = dueDate(o);
  if (due < today)
    return `Overdue by ${workingDaysBetween(due, today)} working day(s)`;
  if (o.neededBy && o.neededBy < due)
    return `Customer needs it by ${o.neededBy}`;
  return `Due ${due}`;
}