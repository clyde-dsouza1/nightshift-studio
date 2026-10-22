const fs=require('node:fs'),path=require('node:path');
exports.tempPrefix=name=>{const dir=path.resolve(__dirname,'../.test-data');fs.mkdirSync(dir,{recursive:true});return path.join(dir,name);};
