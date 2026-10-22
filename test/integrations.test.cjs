const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Integrations, detectProject, relativeFile, createOutputDirectory, runBounded } = require('../desktop/integrations.cjs');

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nightshift-integrations-'));
  t.after(() => {const resolved=fs.realpathSync(dir),base=fs.realpathSync(os.tmpdir()),relative=path.relative(base,resolved);assert.ok(relative&&!relative.startsWith('..')&&!path.isAbsolute(relative)&&path.basename(resolved).startsWith('nightshift-integrations-'));fs.rmSync(resolved, {recursive: true, force: true});});
  return fs.realpathSync(dir);
}

test('engine detection reports real versions and keeps live-editor capability separate', t => {
  const parent = fixture(t);
  for (const name of ['unity', 'unreal', 'godot', 'generic']) fs.mkdirSync(path.join(parent, name));
  const unity = path.join(parent, 'unity');
  fs.mkdirSync(path.join(unity, 'ProjectSettings')); fs.mkdirSync(path.join(unity, 'Assets'));
  fs.writeFileSync(path.join(unity, 'ProjectSettings', 'ProjectVersion.txt'), 'm_EditorVersion: 6000.1.12f1\nm_EditorVersionWithRevision: 6000.1.12f1 (abc)');
  assert.equal(detectProject(unity).version, '6000.1.12f1');
  assert.equal(detectProject(unity).assetsPath, path.join(unity, 'Assets'));
  const unreal = path.join(parent, 'unreal');
  fs.mkdirSync(path.join(unreal, 'Content'));
  fs.writeFileSync(path.join(unreal, 'Game.uproject'), JSON.stringify({FileVersion: 3, EngineAssociation: '5.6'}));
  assert.equal(detectProject(unreal).engine, 'Unreal');
  assert.equal(detectProject(unreal).version, '5.6');
  const godot = path.join(parent, 'godot');
  fs.writeFileSync(path.join(godot, 'project.godot'), 'config_version=5\n[application]\nconfig/features=PackedStringArray("4.5", "GL Compatibility")');
  assert.equal(detectProject(godot).engine, 'Godot');
  assert.equal(detectProject(godot).version, '4.5');
  fs.writeFileSync(path.join(godot, 'project.godot'), 'config_version=5\n[application]');
  assert.equal(detectProject(godot).version, undefined, 'Godot config_version is not an engine version');
  for (const name of ['unity', 'unreal', 'godot', 'generic']) assert.equal(detectProject(path.join(parent, name)).liveEditor, false);
  assert.equal(detectProject(path.join(parent, 'generic')).engine, 'Folder');
  fs.writeFileSync(path.join(unity, 'project.godot'), 'config_version=5');
  assert.equal(detectProject(unity).engine, 'Multiple projects');
});

test('project-relative Blender inputs reject traversal, absolute paths and link escapes', t => {
  const parent = fixture(t), root = path.join(parent, 'game'), outside = path.join(parent, 'outside');
  fs.mkdirSync(root); fs.mkdirSync(outside);
  fs.writeFileSync(path.join(root, 'prop.blend'), 'BLENDER');
  fs.writeFileSync(path.join(outside, 'private.blend'), 'BLENDER');
  assert.equal(relativeFile(root, 'prop.blend', '.blend'), path.join(root, 'prop.blend'));
  for (const invalid of ['../outside/private.blend', '..\\outside\\private.blend', 'C:\\private.blend', path.join(outside, 'private.blend'), 'prop.blend:secret', '\0bad.blend']) {
    assert.throws(() => relativeFile(root, invalid, '.blend'));
  }
  fs.writeFileSync(path.join(root, 'wrong.txt'), 'x');
  assert.throws(() => relativeFile(root, 'wrong.txt', '.blend'));
  fs.symlinkSync(outside, path.join(root, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => relativeFile(root, 'linked/private.blend', '.blend'), /links outside/);
});

test('outputs are unique and an output junction cannot redirect game exports', t => {
  const parent = fixture(t), root = path.join(parent, 'game'), elsewhere = path.join(parent, 'elsewhere');
  fs.mkdirSync(root); fs.mkdirSync(elsewhere);
  const first = createOutputDirectory(root, 'create-starter'), second = createOutputDirectory(root, 'create-starter');
  assert.notEqual(first, second);
  fs.writeFileSync(path.join(first, 'keep.txt'), 'existing output');
  assert.equal(fs.readFileSync(path.join(first, 'keep.txt'), 'utf8'), 'existing output');
  const linkedRoot = path.join(parent, 'linked-game'); fs.mkdirSync(linkedRoot);
  fs.symlinkSync(elsewhere, path.join(linkedRoot, 'Nightshift'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => createOutputDirectory(linkedRoot, 'inspect'), /real folder/);
  assert.deepEqual(fs.readdirSync(elsewhere), []);
});

test('missing Blender remains unavailable, performs no output writes and requires an authorized project', async t => {
  const root = fixture(t);
  const store = {authorizedProject(id) {if (id !== 'game') throw Error('Choose this folder using Browse'); return {folderPath: root};}};
  const integrations = new Integrations(store, {blenderCandidates: []});
  const status = await integrations.status('game');
  assert.equal(status.blender.available, false);
  assert.equal(status.project.engine, 'Folder');
  await assert.rejects(() => integrations.blender('game', 'create-starter'), /not installed/);
  assert.deepEqual(fs.readdirSync(root), []);
  await assert.rejects(() => integrations.status('imported'), /Browse/);
  await assert.rejects(() => integrations.blender('game', 'arbitrary-python'), /not supported/);
  await assert.rejects(() => integrations.blender('game', 'create-starter', '../outside'), /assigned automatically/);
});

test('native workers enforce output and time bounds without invoking a shell', async () => {
  const result = await runBounded(process.execPath, ['-e', 'process.stdout.write("worker-ready")'], {timeout: 5000});
  assert.equal(result.stdout, 'worker-ready');
  await assert.rejects(() => runBounded(process.execPath, ['-e', 'process.stdout.write("x".repeat(20000));setInterval(()=>{},1000)'], {timeout: 5000, outputLimit: 1000}), /too much output/);
  await assert.rejects(() => runBounded(process.execPath, ['-e', 'setInterval(()=>{},1000)'], {timeout: 100}), /too long/);
});
