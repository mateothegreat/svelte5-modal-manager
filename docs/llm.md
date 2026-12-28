# LLM Guide: `@mateothegreat/svelte5-modal-manager`

> **Instructions for the model.** Use this document as the source of truth when writing code that uses `@mateothegreat/svelte5-modal-manager`. Use only the exports, fields, and signatures listed here. If something isn't described, say so instead of inventing an API. Generated code must be Svelte 5 (runes: `$props`, `$state`, `$derived`, `$effect`) and TypeScript.

## 1. What the library does

It is an **imperative modal manager for Svelte 5**. You don't put `<Modal>` tags in your markup. You call `manager.open(...)` from code. The manager:

1. Mounts a wrapper component into `document.body`. The wrapper provides the backdrop, dialog container, and keyboard handling.
2. Renders **your** component inside that wrapper, passing your props plus an `instance` handle.
3. Tracks every open modal in a reactive map, `manager.instances`. It keeps them stacked: the last opened or focused modal is on `top`.
4. Unmounts the modal when you call `instance.close()` or `manager.close(id)`.

```mermaid
flowchart LR
  A["Your code: manager.open(config)"] --> B[ModalManager singleton]
  B --> C[ModalInstance]
  B -->|mount into document.body| D[Wrapper: backdrop + dialog + keybindings]
  D --> E["Your component ({...props, instance})"]
  E -->|instance.close()| B
```

## 2. Installation and imports

```bash
npm install @mateothegreat/svelte5-modal-manager
```

Peer dependency: `svelte@^5`.

| Import path                                        | Exports                                                                                                                                        |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `@mateothegreat/svelte5-modal-manager`             | `manager`, `EscapeKeyBinding`, `Key`, and the types `ModalConfig`, `ModalInstance`, `ModalManager`, `ModalProps`, `KeyBinding`, `KeyBindingFn` |
| `@mateothegreat/svelte5-modal-manager/keybindings` | `Key`, `Modifier`, `EscapeKeyBinding`, and the types `KeyBinding`, `KeyBindingFn`                                                              |

`Modifier` is **not** exported from the package root. Import it from `/keybindings`:

```ts
import {
  manager,
  EscapeKeyBinding,
  Key,
  type ModalProps
} from "@mateothegreat/svelte5-modal-manager";
import { Modifier } from "@mateothegreat/svelte5-modal-manager/keybindings";
```

## 3. API reference

### 3.1 `ModalConfig<P>`

This is the object you pass to `manager.open`.

| Field         | Type                                                              | Default      | Description                                                                                                                                                                                                                                                                    |
| ------------- | ----------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `component`   | `Component` (Svelte 5)                                            | **required** | The component rendered inside the dialog.                                                                                                                                                                                                                                      |
| `id`          | `string`                                                          | random id    | Identifies the modal. It is also used as a DOM id, so it must be unique in the document. `open` throws if any element with that id already exists.                                                                                                                             |
| `props`       | `P`                                                               | `undefined`  | Payload for your component. It is exposed as a deep-reactive `instance.props` and spread into your component's props.                                                                                                                                                          |
| `backdrop`    | `boolean \| { class?: string; attributes?: Record<string, any> }` | `true`       | `true` or `undefined` renders a dimmed, blurred, full-screen backdrop with class `modal-backdrop`. An object does the same, but with extra classes and attributes. `false` renders no backdrop; the dialog wrapper itself becomes the fixed, full-screen, centering container. |
| `dialog`      | `{ class?: string; attributes?: Record<string, any> }`            | see below    | Classes and attributes for the dialog element. The class `modal-content` is always added. If `attributes` is omitted, it defaults to `{ role: "dialog", "aria-modal": "true" }`; if you pass `attributes`, include those yourself.                                             |
| `blurrable`   | `boolean`                                                         | `false`      | If `true`, a mousedown directly on the backdrop closes the modal, but only when it is the `top` modal. This requires a backdrop.                                                                                                                                               |
| `keybindings` | `KeyBinding<P>[]`                                                 | `[]`         | Keyboard shortcuts. Nothing closes on Escape unless you add a binding such as `EscapeKeyBinding`.                                                                                                                                                                              |

The default dialog class uses Tailwind-style utility classes:

```text
text-foreground max-h-[90vh] w-[min(100vw-2rem,28rem)] overflow-y-auto rounded-xl border p-6 shadow-lg bg-background backdrop-blur
```

If you set `dialog.class`, your value replaces this default.

The backdrop is styled with **inline styles**: `position: fixed; inset: 0; z-index: 9999; background: rgba(0,0,0,.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; transition: all 500ms`. To override inline styles with classes, use important modifiers, for example Tailwind v4 `bg-black/80!` or `!bg-black/80` in v3, or use CSS `!important`.

### 3.2 `manager` (singleton `ModalManager`)

| Member      | Signature                                                        | Description                                                                                                                                        |
| ----------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `instances` | `ReactiveMap<string, ModalInstance<any>>`                        | All open modals, keyed by id. It is reactive in templates and `$derived`/`$effect`, through `.size`, `.get`, `.values()`, `.entries()`, and so on. |
| `open`      | `open<P>(config: ModalConfig<P> \| Component): ModalInstance<P>` | Mounts a modal and returns its instance. You can pass a bare component for the no-config case. It must run in the browser.                         |
| `close`     | `close(id: string): void`                                        | Unmounts the modal with that id and reorders the stack.                                                                                            |
| `focus`     | `focus(id: string): void`                                        | Moves the modal with that id to the top of the stack. It throws if the id is not found.                                                            |

`open` also accepts a second argument, `props`. **Do not use it**: it is applied to the internal wrapper, not to your component. Always pass data through `config.props`.

### 3.3 `ModalInstance<P>`

This is returned by `manager.open` and injected into your component as the `instance` prop.

| Member    | Type                 | Description                                                                   |
| --------- | -------------------- | ----------------------------------------------------------------------------- |
| `config`  | `ModalConfig<P>`     | The config used to open the modal, with an `id` always filled in.             |
| `props`   | `P \| undefined`     | A reactive (`$state`) proxy of `config.props`. Mutations re-render the modal. |
| `index`   | `number` (reactive)  | Position in the stack. 0 is the oldest.                                       |
| `top`     | `boolean` (reactive) | `true` if this is the topmost modal.                                          |
| `manager` | `ModalManager`       | A back-reference to the manager.                                              |
| `close()` | `() => void`         | Closes this modal.                                                            |
| `focus()` | `() => void`         | Brings this modal to the top.                                                 |

### 3.4 `ModalProps<P>`

This is the props type for the component you render:

```ts
type ModalProps<P = any> = Omit<P, "instance"> & {
  instance: ModalInstance<P>;
  dialog?: { class?: string; attributes?: Record<string, any> };
  backdrop?: boolean | { class?: string; attributes?: Record<string, any> };
};
```

Your component receives `{ ...config.props, instance }`. That means you can destructure payload fields directly, or read them reactively through `instance.props`. `instance` is a reserved name: a payload field called `instance` is overridden.

### 3.5 Keybindings

```ts
enum Key {
  Escape = "Escape",
  Enter = "Enter",
  Tab = "Tab",
  Shift = "Shift",
  Ctrl = "Ctrl",
  Alt = "Alt",
  Meta = "Meta"
}
enum Modifier {
  Ctrl = "Ctrl",
  Alt = "Alt",
  Shift = "Shift",
  Meta = "Meta"
}

type KeyBindingFn<P> = (instance: ModalInstance<P>) => void | Promise<void>;
type KeyBinding<P> = {
  key: Key;
  modifiers?: Modifier | Modifier[];
  fn: KeyBindingFn<P>;
};

const EscapeKeyBinding: KeyBinding<any>; // { key: Key.Escape, fn: (instance) => instance.close() }
```

Rules:

- A binding matches when `event.key === binding.key` and every listed modifier is pressed. Extra pressed modifiers are not rejected. Bindings are checked in order, and the first match wins.
- `Key.Ctrl` is `"Ctrl"`, but the browser reports `event.key` as `"Control"`, so `Key.Ctrl` never matches as a main key. Use `Modifier.Ctrl` instead.
- `Key` only has the values listed above. For a letter key, cast it: `key: "s" as Key`. Matching is case-sensitive on `event.key`.
- **Each open modal listens on `document`.** If two stacked modals both bind Escape, both fire. Guard custom handlers with `if (!instance.top) return;`. `EscapeKeyBinding` is **not** guarded.

## 4. Behavior you must respect

1. **Browser only.** `manager.open` touches `document`. Call it from event handlers, `onMount`, or `$effect`, never at module top level or during SSR. Importing the package and rendering on the server is safe.
2. **Unique ids.** A custom `id` must not collide with any existing DOM element id, including another open modal. Either omit `id` or check `manager.instances.has(id)` first.
3. **No built-in return value.** `open` returns an instance, not a result. To get a result, pass callback props, or wrap `open` in a `Promise` (see Example 5).
4. **No default Escape or close button.** Add `EscapeKeyBinding`, `blurrable: true`, or a button that calls `instance.close()`.
5. **Reactive props.** If you pass an object that is already `$state`, it stays live: updates from outside the modal re-render it, and the modal can mutate it. Plain objects are wrapped in `$state` by the instance and are reactive inside the modal only.
6. **Stacking.** The newest modal is `top`. Use `instance.focus()` or `manager.focus(id)` to raise another one.
7. **Styling.** Target `.modal-backdrop` and `.modal-content` in global CSS, or pass `backdrop.class` and `dialog.class`.

## 5. Examples, from simple to complex

### Example 1: Minimal modal

```svelte
<!-- Hello.svelte -->
<script lang="ts">
  import type { ModalProps } from "@mateothegreat/svelte5-modal-manager";
  let { instance }: ModalProps = $props();
</script>

<h2>Hello 👋</h2>
<button onclick={() => instance.close()}>Close</button>
```

```svelte
<!-- +page.svelte -->
<script lang="ts">
  import { manager } from "@mateothegreat/svelte5-modal-manager";
  import Hello from "./Hello.svelte";
</script>

<button onclick={() => manager.open(Hello)}>Open</button>
```

### Example 2: Typed payload

```svelte
<!-- UserCard.svelte -->
<script lang="ts">
  import type { ModalProps } from "@mateothegreat/svelte5-modal-manager";
  export type UserCardProps = { name: string; email: string };
  let { instance, name, email }: ModalProps<UserCardProps> = $props();
</script>

<h2>{name}</h2>
<p>{email}</p>
<button onclick={() => instance.close()}>Close</button>
```

```ts
import { manager } from "@mateothegreat/svelte5-modal-manager";
import UserCard, { type UserCardProps } from "./UserCard.svelte";

manager.open<UserCardProps>({
  component: UserCard,
  props: { name: "Ada Lovelace", email: "ada@example.com" }
});
```

### Example 3: Styling, click-outside, and Escape

```ts
import {
  manager,
  EscapeKeyBinding
} from "@mateothegreat/svelte5-modal-manager";

manager.open({
  component: Settings,
  blurrable: true, // click on the backdrop closes it
  keybindings: [EscapeKeyBinding], // Escape closes it
  backdrop: {
    class: "bg-black/80! backdrop-blur-md!",
    attributes: { "data-testid": "settings-backdrop" }
  },
  dialog: {
    class: "w-[40rem] rounded-2xl bg-white p-8 shadow-2xl dark:bg-zinc-900",
    attributes: { "aria-labelledby": "settings-title" }
  }
});
```

To get a toast-style modal with no dim layer, set `backdrop: false`. The dialog wrapper becomes the full-screen centering layer:

```ts
manager.open({
  component: Toast,
  backdrop: false,
  props: { message: "Saved" }
});
```

### Example 4: Custom keybindings with modifiers and a `top` guard

```ts
import {
  manager,
  Key,
  type KeyBinding
} from "@mateothegreat/svelte5-modal-manager";
import { Modifier } from "@mateothegreat/svelte5-modal-manager/keybindings";

type EditorProps = { text: string; onSave: (text: string) => Promise<void> };

const closeTopOnEscape: KeyBinding<EditorProps> = {
  key: Key.Escape,
  fn: (instance) => {
    if (instance.top) instance.close();
  }
};

const saveOnCtrlEnter: KeyBinding<EditorProps> = {
  key: Key.Enter,
  modifiers: [Modifier.Ctrl],
  fn: async (instance) => {
    if (!instance.top || !instance.props) return;
    await instance.props.onSave(instance.props.text);
    instance.close();
  }
};

const saveOnCmdS: KeyBinding<EditorProps> = {
  key: "s" as Key,
  modifiers: Modifier.Meta,
  fn: (instance) => {
    if (instance.top) void instance.props?.onSave(instance.props.text);
  }
};

manager.open<EditorProps>({
  component: Editor,
  props: {
    text: "",
    onSave: async (t) => {
      await api.save(t);
    }
  },
  keybindings: [closeTopOnEscape, saveOnCtrlEnter, saveOnCmdS]
});
```

Note that `saveOnCmdS` doesn't call `preventDefault`, so the browser may still run its own Cmd+S handling.

### Example 5: A confirm dialog that returns a Promise

```svelte
<!-- Confirm.svelte -->
<script lang="ts">
  import type { ModalProps } from "@mateothegreat/svelte5-modal-manager";
  export type ConfirmProps = {
    title: string;
    message: string;
    confirmLabel?: string;
    resolve: (ok: boolean) => void;
  };
  let {
    instance,
    title,
    message,
    confirmLabel = "Confirm",
    resolve
  }: ModalProps<ConfirmProps> = $props();

  const answer = (ok: boolean) => {
    resolve(ok);
    instance.close();
  };
</script>

<h2>{title}</h2>
<p>{message}</p>
<div class="flex justify-end gap-2">
  <button onclick={() => answer(false)}>Cancel</button>
  <button onclick={() => answer(true)}>{confirmLabel}</button>
</div>
```

```ts
// confirm.ts
import { manager, Key } from "@mateothegreat/svelte5-modal-manager";
import Confirm, { type ConfirmProps } from "./Confirm.svelte";

export function confirm(
  opts: Omit<ConfirmProps, "resolve">
): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const done = (ok: boolean) => {
      if (!settled) {
        settled = true;
        resolve(ok);
      }
    };

    manager.open<ConfirmProps>({
      component: Confirm,
      props: { ...opts, resolve: done },
      keybindings: [
        {
          key: Key.Escape,
          fn: (i) => {
            if (i.top) {
              done(false);
              i.close();
            }
          }
        },
        {
          key: Key.Enter,
          fn: (i) => {
            if (i.top) {
              done(true);
              i.close();
            }
          }
        }
      ]
    });
  });
}

// usage
if (
  await confirm({
    title: "Delete project?",
    message: "This cannot be undone.",
    confirmLabel: "Delete"
  })
) {
  await api.deleteProject(id);
}
```

If you also want click-outside dismissal with `blurrable: true`, the modal closes without calling `resolve`. In that case, add the keybinding-free variant shown in Example 7, or resolve `false` from an `onDestroy` in the component when `settled` is still false.

### Example 6: Live reactive props (upload progress)

You can pass an object that is already `$state` so the caller can keep updating the open modal:

```svelte
<!-- Progress.svelte -->
<script lang="ts">
  import type { ModalProps } from "@mateothegreat/svelte5-modal-manager";
  export type ProgressProps = {
    job: { label: string; percent: number; done: boolean };
  };
  let { instance }: ModalProps<ProgressProps> = $props();
  const job = $derived(instance.props!.job);
</script>

<h2>{job.label}</h2>
<progress max="100" value={job.percent}></progress>
{#if job.done}
  <button onclick={() => instance.close()}>Done</button>
{/if}
```

```ts
// upload.svelte.ts (runes require a .svelte.ts file outside components)
import { manager } from "@mateothegreat/svelte5-modal-manager";
import Progress, { type ProgressProps } from "./Progress.svelte";

export async function uploadWithProgress(file: File) {
  const job = $state({
    label: `Uploading ${file.name}`,
    percent: 0,
    done: false
  });
  manager.open<ProgressProps>({ component: Progress, props: { job } });

  await upload(file, (p: number) => (job.percent = p)); // the modal re-renders live
  job.done = true;
}
```

### Example 7: Close confirmation through a nested modal

On Escape, the editor opens a nested "Discard changes?" modal instead of closing right away. Only the top modal reacts.

```svelte
<!-- DiscardConfirm.svelte -->
<script lang="ts">
  import type {
    ModalInstance,
    ModalProps
  } from "@mateothegreat/svelte5-modal-manager";
  export type DiscardProps = { parent: ModalInstance<any> };
  let { instance, parent }: ModalProps<DiscardProps> = $props();
</script>

<p>Discard unsaved changes?</p>
<button onclick={() => instance.close()}>Keep editing</button>
<button
  onclick={() => {
    instance.close();
    parent.close();
  }}>Discard</button>
```

```ts
import {
  manager,
  Key,
  EscapeKeyBinding,
  type KeyBinding
} from "@mateothegreat/svelte5-modal-manager";
import DiscardConfirm, { type DiscardProps } from "./DiscardConfirm.svelte";

type DraftProps = { draft: { body: string; dirty: boolean } };

const guardedEscape: KeyBinding<DraftProps> = {
  key: Key.Escape,
  fn: (instance) => {
    if (!instance.top) return; // the nested modal handles its own Escape
    if (!instance.props?.draft.dirty) return instance.close();
    manager.open<DiscardProps>({
      component: DiscardConfirm,
      props: { parent: instance },
      keybindings: [EscapeKeyBinding] // Escape on the nested modal = keep editing
    });
  }
};

manager.open<DraftProps>({
  component: DraftEditor,
  props: { draft: { body: "", dirty: false } },
  keybindings: [guardedEscape]
});
```

On Escape, the parent's handler returns because the parent is no longer `top`, and the nested modal closes via `EscapeKeyBinding`. Both listeners fire, but only the top one acts.

### Example 8: Stacked modals, focus, and close-all

```ts
import { manager } from "@mateothegreat/svelte5-modal-manager";

const a = manager.open({ id: "inspector", component: Inspector });
const b = manager.open({ id: "palette", component: Palette }); // b.top === true, a.top === false

a.focus(); // or manager.focus("inspector"); now a.top === true
manager.close("palette"); // close by id

export function closeAll() {
  for (const id of [...manager.instances.keys()]) manager.close(id);
}

export function closeTop() {
  const top = [...manager.instances.values()].find((i) => i.top);
  top?.close();
}

export function openOnce(id: string, component: any) {
  return manager.instances.get(id) ?? manager.open({ id, component });
}
```

`openOnce` avoids the duplicate-id error.

### Example 9: Reactive modal debugger or toolbar

`manager.instances` is a `ReactiveMap`, so templates update automatically:

```svelte
<script lang="ts">
  import { manager } from "@mateothegreat/svelte5-modal-manager";
  const open = $derived(
    [...manager.instances.values()].sort((a, b) => a.index - b.index)
  );
</script>

<p>{manager.instances.size} modal(s) open</p>
<table>
  <thead><tr><th>id</th><th>index</th><th>top</th><th></th></tr></thead>
  <tbody>
    {#each open as m (m.config.id)}
      <tr>
        <td>{m.config.id}</td>
        <td>{m.index}</td>
        <td>{m.top ? "✅" : ""}</td>
        <td>
          <button onclick={() => m.focus()}>focus</button>
          <button onclick={() => m.close()}>close</button>
        </td>
      </tr>
    {/each}
  </tbody>
</table>
```

You can also lock page scroll while any modal is open:

```svelte
<script lang="ts">
  import { manager } from "@mateothegreat/svelte5-modal-manager";
  $effect(() => {
    document.body.style.overflow = manager.instances.size > 0 ? "hidden" : "";
  });
</script>
```

### Example 10: Form modal with async submit, validation, and a result

```svelte
<!-- InviteForm.svelte -->
<script lang="ts">
  import type { ModalProps } from "@mateothegreat/svelte5-modal-manager";
  export type InviteProps = {
    teamId: string;
    onInvited: (email: string) => void;
    submit: (teamId: string, email: string) => Promise<void>;
  };
  let { instance, teamId, onInvited, submit }: ModalProps<InviteProps> =
    $props();

  let email = $state("");
  let error = $state<string | null>(null);
  let busy = $state(false);
  const valid = $derived(/^\S+@\S+\.\S+$/.test(email));

  async function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    busy = true;
    error = null;
    try {
      await submit(teamId, email);
      onInvited(email);
      instance.close();
    } catch (err) {
      error = err instanceof Error ? err.message : "Something went wrong";
    } finally {
      busy = false;
    }
  }
</script>

<form {onsubmit}>
  <h2 id="invite-title">Invite a teammate</h2>
  <input
    type="email"
    bind:value={email}
    placeholder="name@company.com"
    autofocus />
  {#if error}<p role="alert">{error}</p>{/if}
  <button type="button" onclick={() => instance.close()} disabled={busy}
    >Cancel</button>
  <button type="submit" disabled={!valid || busy}
    >{busy ? "Sending…" : "Send invite"}</button>
</form>
```

```ts
import {
  manager,
  EscapeKeyBinding
} from "@mateothegreat/svelte5-modal-manager";
import InviteForm, { type InviteProps } from "./InviteForm.svelte";

manager.open<InviteProps>({
  id: `invite-${teamId}`,
  component: InviteForm,
  props: {
    teamId,
    submit: (team, email) => api.invite(team, email),
    onInvited: (email) => toast(`Invited ${email}`)
  },
  keybindings: [EscapeKeyBinding],
  dialog: { attributes: { "aria-labelledby": "invite-title" } }
});
```

### Example 11: SvelteKit SSR-safe opening

```svelte
<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { manager } from "@mateothegreat/svelte5-modal-manager";
  import Welcome from "./Welcome.svelte";

  // Open on load only in the browser. onMount never runs during SSR.
  onMount(() => {
    if (page.url.searchParams.has("welcome")) manager.open(Welcome);
  });
</script>
```

## 6. Gotchas checklist

**Do:**

- Pass data through `config.props` and type components with `ModalProps<P>`.
- Call `manager.open` only in browser code: handlers, `onMount`, or `$effect`.
- Add `EscapeKeyBinding`, `blurrable: true`, or an explicit close button. None is the default.
- Guard custom keybinding handlers with `instance.top` when modals can stack.
- Use callbacks or a `Promise` wrapper to get results back.
- Pass `$state` objects as props when the caller needs to keep updating the modal.
- Import `Modifier` from `@mateothegreat/svelte5-modal-manager/keybindings`.

**Don't:**

- Don't render the modal component in markup. Always go through `manager.open`.
- Don't use the second argument of `manager.open(config, props)`, because it doesn't reach your component.
- Don't reuse an `id` that is already open or already exists in the DOM. `open` throws.
- Don't name a payload field `instance`.
- Don't call `manager.focus(id)` with an unknown id. It throws.
- Don't expect Escape or click-outside to work without configuring them.
- Don't use `Key` values that don't exist, such as `Key.S`. Cast string keys instead (`"s" as Key`).
