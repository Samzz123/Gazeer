import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const manifest = JSON.parse(readFileSync(join(dist, 'manifest.json'), 'utf8'));
if (manifest.manifest_version !== 3) throw new Error('manifest_version must be 3');
if (JSON.stringify(manifest.permissions) !== JSON.stringify(['storage', 'activeTab'])) throw new Error('Unexpected permissions');
const raw = JSON.stringify(manifest);
if (raw.includes('<all_urls>') || raw.includes('*://*/*')) throw new Error('Broad host permission is not allowed');
const files = [manifest.action?.default_popup, manifest.options_ui?.page, ...(manifest.content_scripts ?? []).flatMap(x => x.js ?? [])].filter(Boolean);
for (const file of files) if (!existsSync(join(dist, file))) throw new Error(`Missing dist file: ${file}`);
console.log('OK: extension dist verified');
