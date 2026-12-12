const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const root=path.join(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'docs/nuclear-3d-studio/shared-assets.json'),'utf8'));
test('shared nuclear Studio files must match the pinned canonical scientific release',()=>{
 assert.equal(manifest.schema,'nuclear-studio-shared-v1');
 assert.match(manifest.canonical_source_commit,/^[0-9a-f]{40}$/);
 assert.ok(Object.keys(manifest.files).length>=20);
 for(const [name,expected] of Object.entries(manifest.files)){
  const file=path.resolve(root,name);assert.ok(file.startsWith(root+path.sep),name);
  const bytes=fs.readFileSync(file),sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert.equal(sha,expected,name+' differs from the canonical release; reconcile the shared assets and regenerate the manifest deliberately');
 }
});
