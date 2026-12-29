"use client";
import { useState } from "react";

export default function Status() {
  const [message, setMessage] = useState("");

  async function check(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    const res = await fetch("/api/status", { method: "POST", body });
    setMessage((await res.json()).message);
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
    </main>
  );
}
