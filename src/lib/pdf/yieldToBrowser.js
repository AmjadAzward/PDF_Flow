const BUDGET_MS = 32;

// A message is not throttled in background tabs the way a timer is.
const nextTask = () => new Promise((resolve) => {
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = () => { port1.close(); resolve(); };
  port2.postMessage(null);
});

// Returns a function to await inside long loops. It hands control back to the
// browser at most every 32 ms, so progress is painted and Cancel can be clicked.
export function createYielder() {
  let last = performance.now();
  return async () => {
    if (performance.now() - last < BUDGET_MS) return;
    await nextTask();
    last = performance.now();
  };
}
