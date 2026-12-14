'use strict';
// Run from any directory with Node.js 22 or later.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const archive = path.join(root, 'archive');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const hash = b => createHash('sha256').update(b).digest('hex');
function inside(dir, name) {
  if (!name || /^[/\\]|[:\\\x00-\x1f]/.test(name) ||
      name.split('/').some(x => !x || x === '.' || x === '..' || x.toLowerCase() === '.git')) {
    throw Error('路径异常 ' + name);
  }
  const full = path.resolve(dir, ...name.split('/'));
  if (!full.startsWith(dir + path.sep)) throw Error('路径越界 ' + name);
  return full;
}
function main() {
  const [command = 'verify', dest, scope] = process.argv.slice(2);
  const catalog = read(path.join(archive, 'index.json'));
  if (command === 'list') {
    for (const item of catalog.snapshots) console.log(item.id + '\t' + item.count);
    return;
  }
  if (!['restore','verify'].includes(command) || (command === 'restore' && !dest)) {
    throw Error('node scripts/archive.cjs list | verify | restore <新目录> [分组]');
  }
  const choices = catalog.snapshots.filter(x => !scope || x.id === scope);
  if (!choices.length) throw Error('找不到该分组，请先用 list 查看。');
  const files = new Map(), paths = new Set(), referenced = new Set();
  for (const item of choices) {
    const bytes = fs.readFileSync(inside(archive,item.manifest));
    if (hash(bytes) !== item.sha256) throw Error('清单校验失败 ' + item.id);
    const entries = JSON.parse(bytes);
    if (entries.length !== item.count) throw Error('文件总数不符 ' + item.id);
    for (const [local, digest] of entries) {
      const name = item.id + '/' + local;
      inside(archive, name);
      if (paths.has(name.toLowerCase())) throw Error('路径重复 ' + name);
      paths.add(name.toLowerCase());
      const meta = catalog.objects[digest];
      if (!meta || !/^[0-9a-f]{64}$/.test(digest)) throw Error('清单缺项 ' + name);
      if (!files.has(digest)) files.set(digest, []);
      files.get(digest).push(name);
      referenced.add(meta[0]);
    }
  }
  if (!scope && (files.size !== Object.keys(catalog.objects).length || paths.size !== catalog.paths || referenced.size !== files.size)) throw Error('清单总数不符');
  const target = command === 'restore' ? path.resolve(dest) : null;
  if (target) {
    if (fs.existsSync(target) || target === root || target.startsWith(root + path.sep)) throw Error('请使用仓库外尚不存在的新目录。');
    fs.mkdirSync(target, {recursive:true});
  }
  let sum = 0;
  for (const [digest, names] of files) {
    const [key, size] = catalog.objects[digest];
    const source = inside(archive, key);
    const buf = fs.readFileSync(source);
    if (buf.length !== size || hash(buf) !== digest) throw Error('内容校验失败 ' + key);
    sum += size;
    if (target) for (const name of names) {
      const file = inside(target,name);
      fs.mkdirSync(path.dirname(file),{recursive:true});
      fs.writeFileSync(file,buf,{flag:'wx'});
      if (hash(fs.readFileSync(file)) !== digest) throw Error('还原校验失败 ' + name);
    }
  }
  console.log((target ? '恢复并校验完成' : '校验通过')+'，'+paths.size+' 个文件路径，'+files.size+' 份独立内容，'+sum+' 字节。');
}
try { main(); } catch (err) { console.error(err.message); process.exitCode = 1; }
