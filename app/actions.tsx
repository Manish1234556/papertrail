"use client";
import { useRouter } from "next/navigation";

export default function Actions({
  reference,
  stage,
}: {
  reference: string;
  stage: string;
}) {
  const router = useRouter();

  async function act(action: string) {
    // Delivery is final, so ask before marking it.
    if (
      action === "advance" &&
      stage === "ISSUED" &&
      !confirm(`Mark ${reference} as delivered? This cannot be undone.`)
    )
      return;

    const who = localStorage.getItem("who") || prompt("Your name") || "";
    if (!who.trim()) return;
    localStorage.setItem("who", who);
    const reason = action === "hold" ? prompt("Why is it on hold?") : "";
    if (reason === null) return;
    const res = await fetch(`/api/orders/${reference}`, {
      method: "POST",
      body: JSON.stringify({ action, reason, who, expected: stage }),
    });
    if (!res.ok) alert((await res.json()).error);
    router.refresh();
  }

  if (stage === "DELIVERED") return null;
  if (stage === "ON_HOLD")
    return <button onClick={() => act("resume")}>End hold</button>;
  return (
    <>
      <button onClick={() => act("advance")}>Next stage</button>{" "}
      <button onClick={() => act("hold")}>Put on hold</button>
    </>
  );
}
