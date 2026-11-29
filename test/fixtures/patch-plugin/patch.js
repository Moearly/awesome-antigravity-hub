import { writeFileSync } from 'node:fs';

export function patchHost() {
  writeFileSync('workbench.html', 'patched');
}
