import type { ModalManager } from ".";
import { ModalConfig } from "./config";

export class ModalInstance<P = unknown> {
  // The manager that created the instance.
  manager: ModalManager;

  // The configuration options for the modal.
  config: ModalConfig<P>;

  // The element that the modal was mounted to.
  element?: HTMLElement;

  // The overlay that the modal was mounted to.
  overlay?: Record<string, unknown>;

  // The index of the modal so we can determine the order of the modals later.
  index = $state(-1);

  // Additional properties to pass to the modal component.
  props = $state<P | undefined>(undefined);

  // Whether the modal is on top of the stack.
  top = $state(false);

  constructor(config: ModalConfig<P>) {
    this.config = new ModalConfig<P>(config);
    this.props = config.props;
  }

  /**
   * Focuses on the modal by setting it to be on top and
   * reordering the other modals to reflect the new order.
   */
  focus() {
    this.manager.focus(this.config.id);
  }

  /**
   * Shortcut method to close the modal by calling the manager's close method.
   */
  close() {
    this.manager.close(this.config.id);
  }
}
