// ==========================================
// FILE: src/services/diffService.ts
// ==========================================
import { calculateDiff, DiffResult } from '../utils/diff';

class DiffService {
  generateDiff(oldDoc: any, newDoc: any): DiffResult {
    return calculateDiff(oldDoc, newDoc);
  }

  formatDiff(diff: DiffResult): string {
    const lines: string[] = [];

    if (Object.keys(diff.added).length > 0) {
      lines.push('ADDED:');
      for (const [key, value] of Object.entries(diff.added)) {
        lines.push(`  + ${key}: ${JSON.stringify(value)}`);
      }
    }

    if (Object.keys(diff.removed).length > 0) {
      lines.push('REMOVED:');
      for (const [key, value] of Object.entries(diff.removed)) {
        lines.push(`  - ${key}: ${JSON.stringify(value)}`);
      }
    }

    if (Object.keys(diff.modified).length > 0) {
      lines.push('MODIFIED:');
      for (const [key, { old, new: newVal }] of Object.entries(diff.modified)) {
        lines.push(`  ~ ${key}:`);
        lines.push(`      old: ${JSON.stringify(old)}`);
        lines.push(`      new: ${JSON.stringify(newVal)}`);
      }
    }

    return lines.join('\n');
  }
}

export default new DiffService();