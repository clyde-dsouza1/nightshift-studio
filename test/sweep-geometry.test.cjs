const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{transformSync}=require('esbuild');
const mod={exports:{}};new Function('module','exports',transformSync(fs.readFileSync(path.join(__dirname,'../src/lib/studio/motion.ts'),'utf8'),{loader:'ts',format:'cjs'}).code)(mod,mod.exports);
const geometry=mod.exports.sweepGeometry,bounds={left:200,top:100,width:800,height:600};
test('page sweep chooses travel from activated edge and clamps outside controls to the workspace',()=>{
 for(const [origin,direction,point]of [[{x:100,y:360},'right',[0,260]],[{x:1200,y:360},'left',[800,260]],[{x:550,y:30},'down',[350,0]],[{x:550,y:900},'up',[350,600]]]){
  const g=geometry(bounds,origin);assert.equal(g.direction,direction);assert.deepEqual([g.x,g.y],point);assert.ok(g.width>bounds.width&&g.height>bounds.height);
 }
});
test('inside-stage pointer and keyboard-center origins remain distinct and choose a local direction',()=>{
 const pointer=geometry(bounds,{x:970,y:420}),keyboard=geometry(bounds,{x:940,y:400});
 assert.equal(pointer.direction,'left');assert.deepEqual([pointer.x,pointer.y],[770,320]);assert.notEqual(pointer.start,keyboard.start);
 const empty=geometry({left:0,top:0,width:0,height:0});assert.ok(Number.isFinite(empty.width)&&empty.width>0);
});
