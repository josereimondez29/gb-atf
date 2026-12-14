import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;

// Formas rioplatenses que ya se colaron en la copia de la casa. Si aparece una nueva, súmala acá.
const VOSEO = /\b(vos|sos|tenés|podés|querés|sabés|apuntás|cumplís|manejás|pedís|usás|trabajás|elegí|subí|probá|revisá|recargá|mirá|compartí|recibí|mostrá|contá|mejorá|hacé|arrastrá|sumá|sumalo|agregá|usá|nombrala|exportalo|acá)\b/i;

function walk(dir) {
    return readdirSync(join(ROOT, dir), { withFileTypes: true })
        .filter(e => e.name !== 'vendor')
        .flatMap(e => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])
        .filter(f => f.endsWith('.js') || f.endsWith('.html'));
}

test('la copia visible está en español neutro: sin voseo rioplatense', () => {
    const files = ['index.html', 'README.md', ...walk('assets/js')];
    for (const f of files) {
        const text = readFileSync(join(ROOT, f), 'utf8');
        const hit = text.match(VOSEO);
        assert.equal(hit, null, `${f}: "${hit && hit[0]}" — usa tuteo (Latinoamérica)`);
    }
});
