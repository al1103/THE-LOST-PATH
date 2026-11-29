from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[1]
package = json.loads((root / 'package.json').read_text(encoding='utf-8'))
assert package['version'] == '0.2.0', 'Snapshot must precede product version change'
target = root / 'release' / 'Twelve-Final-Doors-Source-0.2.0-in-progress.zip'
assert not target.exists(), 'Do not overwrite an existing rollback snapshot'
skip_dirs = {'node_modules', 'dist', 'release', 'test-results', 'test-artifacts', 'playwright-report', 'artifacts', 'evidence', '.git', '__pycache__'}
files = []
for name in ['src', 'tests', 'docs', 'scripts', 'build', 'electron', 'assets']:
    folder = root / name
    if not folder.exists():
        continue
    for file in folder.rglob('*'):
        rel = file.relative_to(root)
        if not file.is_file() or any(part in skip_dirs for part in rel.parts):
            continue
        if 'uncle-bay' in str(rel).lower() or file.stat().st_size > 12 * 1024 * 1024:
            continue
        files.append(file)
for file in root.iterdir():
    if file.is_file() and file.suffix.lower() in {'.json', '.md', '.ts', '.html', '.yml'}:
        files.append(file)
hashes = {}
with zipfile.ZipFile(target, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for file in sorted(set(files)):
        rel = file.relative_to(root).as_posix()
        data = file.read_bytes()
        z.writestr(rel, data)
        if rel.startswith('src/'):
            hashes[rel] = hashlib.sha256(data).hexdigest()
    z.writestr('SNAPSHOT-NOT-A-RELEASE.json', json.dumps({'version': package['version'], 'status': 'unfinished V2, superseded by user Uncle Bay brief; not a finished or QA-approved release', 'sourceHashes': hashes}, indent=2))
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    assert json.loads(z.read('package.json'))['version'] == '0.2.0'
    assert b'/src/main.ts' in z.read('index.html')
    assert all(hashlib.sha256((root / p).read_bytes()).hexdigest() == h for p, h in hashes.items()), 'Sources changed during snapshot'
    count = len(z.namelist())
result = {'path': str(target), 'bytes': target.stat().st_size, 'entries': count, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest(), 'status': 'in-progress V2 rollback; not a release'}
(target.parent / 'v2-source-snapshot.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result))
