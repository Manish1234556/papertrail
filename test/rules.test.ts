import { test } from "node:test";
import assert from "node:assert/strict";

import { addWorkingDays, flag, transition, slack } from "../lib/rules";

const order = {
  service: "FINGERPRINT",
  receivedOn: "2027-01-06",
  stage: "RECEIVED",
  heldFrom: null,
  holdReason: null,
  neededBy: null,
};

test("working days skip weekends", () => {
  assert.equal(addWorkingDays("2027-01-08", 3), "2027-01-13");
  assert.equal(addWorkingDays("2027-01-02", 1), "2027-01-04");
});

test("late and at-risk boundaries", () => {
  assert.equal(flag(order, "2027-01-11"), "AT_RISK"); // due today
  assert.equal(flag(order, "2027-01-12"), "LATE");
  assert.equal(flag(order, "2027-01-07"), "AT_RISK"); // due in 2 working days
  assert.equal(flag(order, "2027-01-06"), null);
  assert.equal(flag({ ...order, stage: "DELIVERED" }, "2027-02-01"), null);
});

test("hold needs a reason and returns to the same stage", () => {
  assert.throws(() => transition(order, "hold", "  "));
  const held = transition({ ...order, stage: "SUBMITTED" }, "hold", "Query");
  assert.throws(() => transition(held, "advance"));
  assert.equal(transition(held, "resume").stage, "SUBMITTED");
});

test("delivered orders cannot change", () => {
  const done = { ...order, stage: "DELIVERED" };
  assert.throws(() => transition(done, "advance"));
  assert.throws(() => transition(done, "hold", "x"));
});

const cert = { ...order, service: "POLICE_CERT", receivedOn: "2027-01-08" };

test("an earlier customer date makes an order more urgent", () => {
  assert.equal(slack(cert, "2027-01-11"), 5);
  assert.equal(slack({ ...cert, neededBy: "2027-01-14" }, "2027-01-11"), -1);
});

test("a held order is ranked by the stage it left", () => {
  const held = { ...cert, stage: "ON_HOLD", heldFrom: "SUBMITTED" };
  assert.equal(slack(held, "2027-01-11"), 7);
});