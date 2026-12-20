<script lang="ts" module>
  export type TransitionProbeProps = {
    onTransition: (name: string) => void;
  };
</script>

<script lang="ts">
  import type { ModalProps } from "@mateothegreat/svelte5-modal-manager";

  let { onTransition }: ModalProps<TransitionProbeProps> = $props();

  function record(_node: Element, name: string) {
    onTransition(name);
    return { duration: 0 };
  }
</script>

<p in:record={"in-local"}>local</p>
<p in:record|global={"in-global"}>global</p>
<p out:record={"out-local"}>out local</p>
<p out:record|global={"out-global"}>out global</p>
