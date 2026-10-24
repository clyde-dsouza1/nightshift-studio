const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),asar=require('@electron/asar'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),archive=process.env.NIGHTSHIFT_ASAR||path.join(root,'release/win-unpacked/resources/app.asar');
let checked=0;
function walk(relative){for(const item of fs.readdirSync(path.join(root,relative),{withFileTypes:true})){const file=path.join(relative,item.name);if(item.isDirectory())walk(file);else{assert.ok(asar.extractFile(archive,file).equals(fs.readFileSync(path.join(root,file))),'Packaged file differs: '+file);checked++;}}}
for(const dir of ['desktop','dist'])walk(dir);
const version=require('../package.json').version;assert.equal(JSON.parse(asar.extractFile(archive,'package.json').toString()).version,version);
const feed=require('js-yaml').load(fs.readFileSync(path.join(root,'release/latest.yml'),'utf8'));assert.equal(feed.version,version);
for(const entry of feed.files){const file=path.join(root,'release',`Nightshift Studio Setup ${version}.exe`);assert.equal(entry.url.replace(/ /g,'-'),`Nightshift-Studio-Setup-${version}.exe`);assert.equal(fs.statSync(file).size,entry.size);assert.equal(crypto.createHash('sha512').update(fs.readFileSync(file)).digest('base64'),entry.sha512);}
console.log(`PACKAGED SOURCE PASS: ${checked} desktop/built files match, version ${version}, update-feed size/SHA-512 match. No installed data touched.`);
