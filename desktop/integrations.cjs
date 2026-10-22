const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');

function inside(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}

function relativeFile(root, relativePath, extension) {
  if (typeof relativePath !== 'string' || !relativePath.trim() || relativePath.length > 4096 || /[\0:]/.test(relativePath) || path.isAbsolute(relativePath) || path.win32.isAbsolute(relativePath)) {
    throw Error('Enter a file path relative to the selected project folder.');
  }
  const candidate = path.resolve(root, relativePath.replace(/[\\/]/g, path.sep));
  if (!inside(root, candidate)) throw Error('This file is outside the selected project folder.');
  const real = fs.realpathSync(candidate);
  if (!inside(root, real)) throw Error('This file links outside the selected project folder.');
  if (!fs.statSync(real).isFile() || (extension && path.extname(real).toLowerCase() !== extension)) throw Error('Choose a ' + (extension || 'regular') + ' file inside this project.');
  return real;
}

function boundedText(root, relativePath) {
  const file = relativeFile(root, relativePath);
  if (fs.statSync(file).size > 1024 * 1024) throw Error('Project descriptor is unexpectedly large.');
  return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
}

function existingDirectory(root, relativePath) {
  const candidate = path.join(root, relativePath);
  if (!fs.existsSync(candidate)) return undefined;
  const real = fs.realpathSync(candidate);
  return inside(root, real) && fs.statSync(real).isDirectory() ? real : undefined;
}

function detectProject(root) {
  const found = [];
  if (fs.existsSync(path.join(root, 'ProjectSettings', 'ProjectVersion.txt'))) {
    const text = boundedText(root, 'ProjectSettings/ProjectVersion.txt');
    found.push({engine: 'Unity', version: text.match(/^m_EditorVersion:\s*(.+)$/m)?.[1]?.trim(), descriptor: path.join(root, 'ProjectSettings', 'ProjectVersion.txt'), assetsPath: existingDirectory(root, 'Assets'), liveEditor: false, details: 'Unity project files are connected. A live Unity Editor bridge is not connected.'});
  }
  const unreal = fs.readdirSync(root, {withFileTypes: true}).filter(entry => (entry.isFile() || entry.isSymbolicLink()) && entry.name.toLowerCase().endsWith('.uproject')).map(entry => entry.name).sort();
  for (const name of unreal.slice(0, 8)) {
    let descriptor;
    try { descriptor = JSON.parse(boundedText(root, name)); } catch (error) { throw Error('Cannot read Unreal project descriptor: ' + error.message); }
    const association = typeof descriptor.EngineAssociation === 'string' ? descriptor.EngineAssociation : undefined;
    found.push({engine: 'Unreal', version: association, descriptor: path.join(root, name), assetsPath: existingDirectory(root, 'Content'), liveEditor: false, details: 'Unreal project files are connected' + (association ? ' (engine association ' + association + ')' : '') + '. Binary .uasset files are never edited as text. A live Unreal Editor bridge is not connected.'});
  }
  if (fs.existsSync(path.join(root, 'project.godot'))) {
    const text = boundedText(root, 'project.godot');
    const features = text.match(/^config\/features\s*=\s*PackedStringArray\(([^\r\n]*)\)/m)?.[1] || '';
    const version = features.match(/"(\d+\.\d+(?:\.\d+)?)"/)?.[1];
    found.push({engine: 'Godot', version, descriptor: path.join(root, 'project.godot'), assetsPath: root, liveEditor: false, details: 'Godot project files are connected' + (version ? ' (declared compatibility ' + version + ')' : '') + '. A live Godot Editor bridge is not connected.'});
  }
  if (found.length > 1) return {engine: 'Multiple projects', liveEditor: false, details: 'This folder contains multiple engine descriptors: ' + found.map(item => item.engine + ' / ' + path.basename(item.descriptor)).join(', ') + '. Choose one engine project root for a clear connection.'};
  return found[0] || {engine: 'Folder', assetsPath: root, liveEditor: false, details: 'Local project folder connected. No Unity, Unreal or Godot project descriptor was found at this root.'};
}

function stopChild(child) {
  if (!child.pid) return;
  if (process.platform === 'win32') spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], {windowsHide: true, timeout: 5000, stdio: 'ignore'});
  else child.kill('SIGKILL');
}

function runBounded(executable, args, {cwd, env, timeout = 120000, outputLimit = 1024 * 1024} = {}) {
  return new Promise((resolve, reject) => {
    let stdout = '', stderr = '', bytes = 0, failed = false;
    const child = spawn(executable, args, {cwd, env, shell: false, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']});
    const fail = message => {
      if (failed) return;
      failed = true;
      clearTimeout(timer);
      stopChild(child);
      child.stdout?.destroy(); child.stderr?.destroy();
      reject(Error(message));
    };
    const timer = setTimeout(() => fail('Blender took too long and its worker was stopped. Partial outputs remain in the run folder.'), timeout);
    function collect(stream, text) {
      bytes += text.length;
      if (bytes > outputLimit) return fail('Blender produced too much output and its worker was stopped.');
      if (stream === 'stdout') stdout += text.toString('utf8'); else stderr += text.toString('utf8');
    }
    child.stdout.on('data', chunk => collect('stdout', chunk));
    child.stderr.on('data', chunk => collect('stderr', chunk));
    child.once('error', error => { clearTimeout(timer); if (!failed) {failed = true; reject(Error('Cannot start Blender: ' + error.message));} });
    child.once('close', code => {
      clearTimeout(timer);
      if (failed) return;
      if (code !== 0) return reject(Error('Blender exited with code ' + code + '. ' + (stderr || stdout).slice(-2000)));
      resolve({stdout, stderr});
    });
  });
}

function blenderCandidates() {
  const candidates = [];
  if (process.env.NIGHTSHIFT_BLENDER_PATH) candidates.push(process.env.NIGHTSHIFT_BLENDER_PATH);
  const located = spawnSync(process.platform === 'win32' ? 'where.exe' : 'which', ['blender'], {encoding: 'utf8', windowsHide: true, timeout: 3000, maxBuffer: 65536});
  if (located.status === 0) candidates.push(...located.stdout.trim().split(/\r?\n/).slice(0, 4));
  if (process.platform === 'win32') {
    for (const programRoot of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs')].filter(Boolean)) {
      const foundation = path.join(programRoot, 'Blender Foundation');
      if (!fs.existsSync(foundation)) continue;
      const folders = fs.readdirSync(foundation, {withFileTypes: true}).filter(entry => entry.isDirectory()).map(entry => entry.name).sort((a, b) => b.localeCompare(a, undefined, {numeric: true})).slice(0, 8);
      candidates.push(path.join(foundation, 'blender.exe'), ...folders.map(folder => path.join(foundation, folder, 'blender.exe')));
    }
  }
  return [...new Set(candidates)].filter(candidate => {
    try {return fs.statSync(candidate).isFile();} catch {return false;}
  }).slice(0, 6);
}

function createOutputDirectory(root, operation) {
  let folder = root;
  for (const part of ['Nightshift', 'exports']) {
    folder = path.join(folder, part);
    if (fs.existsSync(folder)) {
      if (fs.lstatSync(folder).isSymbolicLink() || !fs.statSync(folder).isDirectory() || !inside(root, fs.realpathSync(folder))) throw Error('The Nightshift export directory must be a real folder inside this project.');
    } else fs.mkdirSync(folder);
  }
  const name = operation + '-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + crypto.randomBytes(4).toString('hex');
  const destination = path.join(folder, name);
  fs.mkdirSync(destination);
  if (!inside(root, fs.realpathSync(destination))) throw Error('The export path is outside this project.');
  return destination;
}

class Integrations {
  constructor(store, options = {}) {
    this.store = store;
    this.candidates = options.blenderCandidates;
    this.detected = null;
    this.checkedAt = 0;
    this.busy = false;
  }

  async findBlender() {
    if (this.detected && Date.now() - this.checkedAt < 60000) return this.detected;
    if (this.detecting) return this.detecting;
    this.detecting = (async () => {
      const candidates = this.candidates === undefined ? blenderCandidates() : this.candidates;
      let found = {available: false};
      for (const candidate of candidates) {
        try {
          const result = await runBounded(candidate, ['--version'], {timeout: 5000, outputLimit: 65536});
          const version = result.stdout.match(/^Blender\s+(\d+\.\d+(?:\.\d+)?[^\r\n]*)/m)?.[1];
          if (version) {found = {available: true, path: fs.realpathSync(candidate), version}; break;}
        } catch { /* An invalid installation is unavailable, never a simulated connection. */ }
      }
      this.detected = found; this.checkedAt = Date.now();
      return found;
    })();
    try {return await this.detecting;} finally {this.detecting = null;}
  }

  async status(projectId) {
    const project = this.store.authorizedProject(projectId);
    const detectedProject = detectProject(project.folderPath);
    return {blender: await this.findBlender(), project: detectedProject};
  }

  async blender(projectId, operation, relativePath = '') {
    if (!['inspect', 'create-starter'].includes(operation)) throw Error('This Blender operation is not supported.');
    if (this.busy) throw Error('A Blender worker is already running.');
    const project = this.store.authorizedProject(projectId), root = project.folderPath;
    const source = operation === 'inspect' ? relativeFile(root, relativePath, '.blend') : null;
    if (operation === 'create-starter' && relativePath) throw Error('Starter output paths are assigned automatically to protect existing files.');
    this.busy = true;
    let outputDir;
    try {
      const installation = await this.findBlender();
      if (!installation.available) throw Error('Blender is not installed in a detected location. Install Blender or set NIGHTSHIFT_BLENDER_PATH, then try again.');
      const major = Number(installation.version.split('.')[0]);
      if (major < 3) throw Error('These Blender tools require Blender 3.0 or later.');
      outputDir = createOutputDirectory(root, operation);
      const requestPath = path.join(outputDir, 'request.json');
      fs.writeFileSync(requestPath, JSON.stringify({operation, root, source, outputDir}), {flag: 'wx'});
      const runtimeDir = path.join(outputDir, '.runtime');
      for (const name of ['config', 'scripts', 'datafiles', 'temp']) fs.mkdirSync(path.join(runtimeDir, name), {recursive: true});
      const worker = path.join(__dirname, 'blender_worker.py');
      const result = await runBounded(installation.path, ['--background', '--factory-startup', '--disable-autoexec', '--threads', '2', '--python-exit-code', '1', '--python', worker, '--', requestPath], {
        cwd: root,
        env: {...process.env, PYTHONDONTWRITEBYTECODE: '1', BLENDER_USER_CONFIG: path.join(runtimeDir, 'config'), BLENDER_USER_SCRIPTS: path.join(runtimeDir, 'scripts'), BLENDER_USER_DATAFILES: path.join(runtimeDir, 'datafiles'), TEMP: path.join(runtimeDir, 'temp'), TMP: path.join(runtimeDir, 'temp'), TMPDIR: path.join(runtimeDir, 'temp')},
        timeout: operation === 'inspect' ? 60000 : 180000,
      });
      const reportPath = relativeFile(root, path.relative(root, path.join(outputDir, 'result.json')), '.json');
      if (fs.statSync(reportPath).size > 1024 * 1024) throw Error('Blender result exceeded the output limit.');
      const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
      if (!Array.isArray(report.artifacts) || report.artifacts.length > 10) throw Error('Blender returned an invalid result.');
      for (const artifact of report.artifacts) {
        if (typeof artifact.path !== 'string' || !inside(outputDir, fs.realpathSync(artifact.path)) || !fs.statSync(artifact.path).isFile()) throw Error('Blender returned an invalid artifact path.');
      }
      fs.writeFileSync(path.join(outputDir, 'worker.log'), result.stdout + '\n' + result.stderr, {flag: 'wx'});
      return {...report, outputDir, reportPath, blenderVersion: installation.version, stdout: result.stdout.slice(-4000), stderr: result.stderr.slice(-2000)};
    } catch (error) {
      if (outputDir) {
        try {fs.writeFileSync(path.join(outputDir, 'failure.txt'), String(error.message), {flag: 'wx'});} catch {}
        throw Error(error.message + '\nRecoverable run folder: ' + outputDir);
      }
      throw error;
    } finally {this.busy = false;}
  }
}

module.exports = {Integrations, detectProject, relativeFile, createOutputDirectory, runBounded};
