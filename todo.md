# TODO

## 9. Gotchas & Anti-Patterns (validated)

Only confirmed items. Code wins.

- [ ] SSR: `open()` needs DOM. `document.getElementById` (`src/lib/manager.ts:L31`), `document.body` mount (`L43`). `manager` is module-global, shared per process (`L126`). Guard or document.
- [ ] Double close: `unmount(undefined)` hits DEV `STATE_SYMBOL in undefined` → TypeError (svelte `render.js:325-330`). Prod: silent no-op. Normal double close is safe (entry already deleted). Only failed-mount entries stay registered.
- [ ] Failed mount: `instances.set` (`manager.ts:L40`) runs before `mount` (`L42`). Throw in mount leaves entry with no overlay.
- [ ] Stacked key handlers: `handleKeyDown` (`src/lib/modal.svelte:L22-44`) has no top gate. Every modal's bindings fire.
- [ ] Binding order: first match `return`s (`modal.svelte:L35`). Extra held modifiers still match (only required ones checked, `L26-31`).
- [ ] Async key handlers: `await binding.fn(instance)` (`modal.svelte:L34`) has no try/catch. Rejection unhandled.
- [ ] `closed` callback: only on wrapper props (`modal.svelte:L8,L48-50`). Registered only when `keybindings` non-empty (`L41`). Manager never passes it (`manager.ts:L44-47`). No public close hook.
- [ ] Blur close fires on `mousedown` (`modal.svelte:L103`), backdrop only (`L16`), top modal only.
- [ ] Transitions: `unmount` without `{ outro: true }` (`manager.ts:L60`). Outro skipped.
- [ ] Config mutation: `dialog` defaults written into caller object. `ModalConfig` ctor uses shallow `Object.assign` (`src/lib/config.ts:L99`), so `instance.config.dialog` is the caller's object (`modal.svelte:L54-68`).
- [ ] Types vs runtime: `strictNullChecks: false` (`tsconfig.json:L10`) collapses `P | undefined` (`instance.svelte.ts:L21`). `config.id` typed optional (`config.ts:L12`) but always set (`L100`).
- [ ] Context: `mount()` (`manager.ts:L42`) creates a new root. Modal components cannot read app `setContext` values.
- [ ] Accessibility: no focus trap, focus return, scroll lock, or Escape default in `modal.svelte`. Escape only via keybindings.
- [ ] Random ids: `Math.random()` ids (`config.ts:L100`) not collision-checked. Collision check (`manager.ts:L31`) runs only when id passed by user.

## 10. Discrepancies (validated positives)

- [ ] No root `README.md` exists. Only `docs/readme.md`; its "Usage" section is empty (`docs/readme.md:L29-30`).
- [ ] Backdrop on by default. Only `false` disables it (`src/lib/modal.svelte:L73-88`). Fix docs at `docs/readme.md:L200-202`.
- [ ] Blurrable closes on `mousedown`, not click (`docs/readme.md:L264-266`).
- [ ] `open(config, props)` second arg reaches wrapper only (`manager.ts:L44-47`). Component gets `instance.props` = `config.props` (`instance.svelte.ts:L28`, `modal.svelte:L129`). Fix docs/types.
- [ ] `keybindings` is an array only (`config.ts:L66`). Stale comment at `config.ts:L63-64` says record. Only `Key` enum accepted (`keybindings.ts:L6-10`).
- [ ] `Key.Ctrl` never matches. Enum value is `"Ctrl"` (`keybindings.ts:L36`); browsers report `"Control"`. Use `Modifier.Ctrl`.
- [ ] `Modifier` not exported from root (`src/lib/index.ts:L3`). Only via `/keybindings` subpath.
- [ ] `ModalProps` `dialog`/`backdrop` never used by wrapper (`src/lib/props.ts:L93-103`, `modal.svelte:L129`).
- [ ] Markup not "none": one or two wrapper divs per modal (`modal.svelte:L101-153`). Fix `docs/readme.md:L5`.
- [ ] `cliff.toml` referenced by CI (`.github/workflows/publish.yaml:L42`) but absent from repo.

## 11. Dead / unused code (validated)

- [ ] `src/lib/manager.ts:L64-66`: `Object.values(this.instances)` on `ReactiveMap` yields nothing. `isOnTop` does not exist on `ModalInstance` (field is `top`). Loop is a no-op. Remove or change to `this.instances.values()` + `top`.
- [ ] `ModalInstance.element` (`src/lib/instance.svelte.ts:L12`): never set or read.
- [ ] `externalClickEvent` (`src/lib/modal.svelte:L9,L12`): never passed or read.
- [ ] `demo/src/lib/keybindings.ts` and `demo/src/lib/state.svelte.ts`: no imports in `demo/src`.

## Unverified (needs test, not todo)

- [ ] `instance.props` "is a $state proxy copy" (`docs/readme.md:L108`). Not confirmed; check whether `$state` clones or proxies the caller object.
- [ ] SvelteKit SSR/hydration behavior.
- [ ] Svelte 5.0.0 through 5.56.x behavior.
- [ ] Real-browser stacking/layout (jsdom has no layout).

## Rejected (claim wrong, do not track)

- "`./` entry malformed" — no such key; `"./*"` valid.
- `"."` lacks default/types condition — it has `types`, `svelte`, `default` (`package.json:L6-12`).
- Subpath `/keybindings` does not resolve — it resolves to `dist/keybindings.js` via `"./*"` after build.
- `types` points at `./dist/index.js` — it is `./dist/index.d.ts` (`package.json:L5`).
- Every modal `z-index: 9999` — code uses `40 + instance.index` (`modal.svelte:L107,L142`). `focus()` does change stacking via index.
- `focus()` no visual effect — false, see above.
- Version 0.8.3 — `package.json` says 0.8.6. Git tag at HEAD is 0.8.7. Docs stale, not a code bug.
