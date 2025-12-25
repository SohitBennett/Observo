// ==========================================
// FILE: src/utils/diff.ts
// ==========================================
export interface DiffResult {
  added: Record<string, any>;
  removed: Record<string, any>;
  modified: Record<string, { old: any; new: any }>;
}

export function calculateDiff(oldDoc: any, newDoc: any): DiffResult {
  const result: DiffResult = {
    added: {},
    removed: {},
    modified: {},
  };

  const oldKeys = new Set(Object.keys(oldDoc || {}));
  const newKeys = new Set(Object.keys(newDoc || {}));

  // Find added fields
  for (const key of newKeys) {
    if (!oldKeys.has(key)) {
      result.added[key] = newDoc[key];
    }
  }

  // Find removed fields
  for (const key of oldKeys) {
    if (!newKeys.has(key)) {
      result.removed[key] = oldDoc[key];
    }
  }

  // Find modified fields
  for (const key of oldKeys) {
    if (newKeys.has(key) && !deepEqual(oldDoc[key], newDoc[key])) {
      result.modified[key] = {
        old: oldDoc[key],
        new: newDoc[key],
      };
    }
  }

  return result;
}

function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== typeof b) return false;
  
  if (typeof a === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    
    if (keysA.length !== keysB.length) return false;
    
    for (const key of keysA) {
      if (!keysB.includes(key)) return false;
      if (!deepEqual(a[key], b[key])) return false;
    }
    
    return true;
  }
  
  return false;
}