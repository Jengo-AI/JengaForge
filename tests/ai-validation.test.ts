import assert from "node:assert/strict";
import { test } from "node:test";
import { parseChatHistory } from "../server/services/aiValidation.js";

test("chat history accepts omitted history, current client entries and legacy text entries", () => {
  assert.deepEqual(parseChatHistory(undefined), []);
  assert.deepEqual(parseChatHistory([
    { role: "user", parts: [{ text: "Help me build a workflow" }] },
    { role: "model", text: "What are you working on?" },
  ]), [
    { role: "user", parts: [{ text: "Help me build a workflow" }] },
    { role: "model", parts: [{ text: "What are you working on?" }] },
  ]);
});

test("only the latest ten messages with bounded text reach the model", () => {
  const entry = { role: "user", parts: [{ text: "x".repeat(1_200) }] };
  const result = parseChatHistory([null, ...Array.from({ length: 10 }, () => entry)]);
  assert.equal(result?.length, 10);
  assert.equal(result?.[0].parts[0].text.length, 1000);
});

test("invalid roles, missing text and too many parts are rejected", () => {
  assert.equal(parseChatHistory([null]), null);
  assert.equal(parseChatHistory([{ role: "system", text: "Hello" }]), null);
  assert.equal(parseChatHistory([{ role: "user", parts: [{ text: " " }] }]), null);
  assert.equal(parseChatHistory([{ role: "user", parts: Array.from({ length: 5 }, () => ({ text: "Hi" })) }]), null);
});

test("a display-only greeting never becomes the first Gemini history turn", () => {
  assert.deepEqual(parseChatHistory([{ role: "model", text: "Welcome to JengaForge" }]), []);
  assert.deepEqual(parseChatHistory([
    { role: "model", text: "Earlier response outside the retained window" },
    { role: "user", text: "Find audio tools" },
    { role: "model", text: "Here are two" },
  ])?.map(turn => turn.role), ["user", "model"]);
});
