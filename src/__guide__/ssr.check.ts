import { manager, type ModalInstance } from "@mateothegreat/svelte5-modal-manager";
import { render } from "svelte/server";
import { expect, test } from "vitest";
import FileRow from "./file-row.svelte";
import HelloModal from "./hello-modal.svelte";
import { closeTopOnEscape } from "./modal-keys";
import ProgressModal, { type ProgressModalProps } from "./progress-modal.svelte";

test("importing the package and rendering an opener on the server is safe", () => {
  const { body } = render(FileRow);
  expect(body).toContain("report.pdf");
  expect(manager.instances.size).toBe(0);
});

test("manager.open() fails on the server", () => {
  expect(() => manager.open({ component: HelloModal })).toThrow(/document is not defined/);
});

// Type-only: "Right" snippets from the anti-pattern section must compile.
export function rightSnippets(instance: ModalInstance<ProgressModalProps>) {
  if (manager.instances.get("modal-upload") === instance) instance.close();
  manager.open({ component: HelloModal, keybindings: [closeTopOnEscape] });
  manager.open({ component: HelloModal, backdrop: { class: "bg-black/80! backdrop-blur-md!" } });
  manager.open<ProgressModalProps>({ component: ProgressModal, props: { label: "Uploading", percent: 0 } });
}
