// The public examples and the sandbox share a local record. No identity, token or customer data.
export const demoKey = 'amplified-workspace-demo-v1';
export function readLocal(key:string) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
export function rememberExample(field:'bills'|'questions',index:number) {
  const state = readLocal(demoKey) || {};
  const entries = Array.isArray(state[field]) ? state[field] : [];
  try {
    localStorage.setItem(demoKey,JSON.stringify({...state,[field]:[...new Set([...entries,index])]}));
  } catch { /* The demonstration remains usable without local storage. */ }
}
