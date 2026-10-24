const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{transformSync}=require('esbuild');
const output=transformSync(fs.readFileSync(path.join(__dirname,'../src/lib/studio/composer.ts'),'utf8'),{loader:'ts',format:'cjs'}).code;
const mod={exports:{}};new Function('module','exports',output)(mod,mod.exports);
test('chat Enter sends once, Shift preserves newline and IME candidate confirmation never sends',()=>{
 let sent=0,prevented=0;
 const trigger=(changes={})=>mod.exports.composerKeyDown({key:'Enter',shiftKey:false,repeat:false,nativeEvent:{isComposing:false,keyCode:13},preventDefault:()=>prevented++,...changes},()=>sent++);
 trigger();assert.equal(sent,1);assert.equal(prevented,1);
 trigger({shiftKey:true});trigger({nativeEvent:{isComposing:true,keyCode:13}});trigger({nativeEvent:{isComposing:false,keyCode:229}});trigger({key:'a'});
 assert.equal(sent,1);assert.equal(prevented,1);
 trigger({repeat:true});assert.equal(sent,1);assert.equal(prevented,2);
});
