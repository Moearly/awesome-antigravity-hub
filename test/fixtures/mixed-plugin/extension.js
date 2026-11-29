import { execFile } from 'node:child_process';

export function openDebug() {
  execFile('app', ['--remote-debugging-port=9222']);
}
