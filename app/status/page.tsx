"use client";
import { useState } from "react";

const STEPS = ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"];
const LABELS = [
  "Received",
  "Documents checked",
  "Submitted",
  "Issued",
  "Delivered",
];

export default function Status() {
  const [message, setMessage] = useState("");
  const [stage, setStage] = useState("");

  async function check(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    const res = await fetch("/api/status", { method: "POST", body });
    const data = await res.json();
    setMessage(data.message);
    setStage(data.stage ?? "");
  }

  return (
    <main>
      <h1>Where is my order?</h1>
      <form onSubmit={check}>
        <p>
          <label>
            Order reference{" "}
            <input name="reference" placeholder="PT-1001" required />
          </label>
        </p>
        <p>
          <label>
            Email <input name="email" type="email" required />
          </label>
        </p>
        <button>Check status</button>
      </form>
      <p role="status">{message}</p>
      {stage && (
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i <= STEPS.indexOf(stage) ? "reached" : ""}>
              {LABELS[i]}
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
