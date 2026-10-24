const crypto=require('node:crypto');
function assertMatchingAsset(asset,file){const digest='sha256:'+crypto.createHash('sha256').update(file).digest('hex');if(asset.size!==file.length||asset.digest!==digest)throw Error('Existing draft asset cannot be verified against this build: '+asset.name+'. Do not publish mixed installer files.');}
function confirmed(release,version,names){return release?.draft===false&&release.tag_name==='v'+version&&Array.isArray(release.assets)&&names.every(name=>release.assets.some(a=>a.name===name));}
async function publishAndConfirm(publish,read,version,names){let result;try{result=await publish();}catch(error){try{result=await read();}catch{throw error;}if(!confirmed(result,version,names))throw error;return result;}if(!confirmed(result,version,names))throw Error('Release publication could not be confirmed. Inspect the private draft before retrying.');return result;}
module.exports={assertMatchingAsset,publishAndConfirm};
