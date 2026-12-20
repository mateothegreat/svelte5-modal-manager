import { manager } from "@mateothegreat/svelte5-modal-manager";
import { flushSync, tick } from "svelte";
import { expect, test } from "vitest";
import TransitionProbe, { type TransitionProbeProps } from "./transition-probe.svelte";

test("which transitions run on open and close", async () => {
  const log: string[] = [];
  const instance = manager.open<TransitionProbeProps>({
    component: TransitionProbe,
    props: { onTransition: (name) => log.push(name) }
  });
  flushSync();
  await tick();
  await new Promise((resolve) => setTimeout(resolve, 50));
  const afterOpen = [...log];
  instance.close();
  flushSync();
  await new Promise((resolve) => setTimeout(resolve, 50));
  console.log("TRANSITIONS open:", JSON.stringify(afterOpen), "all:", JSON.stringify(log));
  expect(true).toBe(true);
});
