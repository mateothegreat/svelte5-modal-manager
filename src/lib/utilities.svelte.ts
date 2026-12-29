/**
 * A reactive map that can be observed for changes using `$state()`.
 *
 * @category utilities
 */
export class ReactiveMap<K, V> extends Map<K, V> {
  #state = $state(false);

  get size() {
    this.#track();
    return super.size;
  }

  #track() {
    return this.#state;
  }

  #trig() {
    this.#state = !this.#state;
  }

  get(key: K) {
    this.#track();
    return super.get(key);
  }

  set(key: K, value: V) {
    const result = super.set(key, value);
    this.#trig();
    return result;
  }

  delete(key: K) {
    const result = super.delete(key);
    if (result) this.#trig();
    return result;
  }

  clear() {
    const result = super.clear();
    this.#trig();
    return result;
  }

  keys() {
    this.#track();
    return super.keys();
  }
  values() {
    this.#track();
    return super.values();
  }
  entries() {
    this.#track();
    return super.entries();
  }
  forEach(fn: (value: V, key: K, map: Map<K, V>) => void) {
    this.#track();
    return super.forEach(fn);
  }

  [Symbol.iterator]() {
    this.#track();
    return super[Symbol.iterator]();
  }
}
