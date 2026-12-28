/** Isolated end-to-end Blender -> GLB -> Three.js native browser regression. */
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=await mkdtemp(join(tmpdir(),'office-nightmares-glb-'));
const glbPath=join(dir,'probe.glb');
let server,browser;
try {
  const proc=spawnSync(process.env.BLENDER_EXECUTABLE||'blender',
    ['-b','--factory-startup','--python-exit-code','1','--python',join(root,'tools/build-pipeline-probe.py'),'--',glbPath],
    {encoding:'utf8',timeout:120_000});
  assert.equal(proc.status,0,proc.error?.message||proc.stdout+proc.stderr);
  console.log(proc.stdout.match(/PROBE_EXPORT (.+)/)?.[0]);
  assert.match(proc.stdout,/PROBE_REIMPORT PASS/);
  console.log("PASS Blender GLB reimport");
  const glb=await readFile(glbPath);
  assert.equal(glb.toString('ascii',0,4),'glTF'); assert.equal(glb.readUInt32LE(4),2);
  assert.equal(glb.readUInt32LE(8),glb.length); assert.equal(glb.toString('ascii',16,20),'JSON');
  const manifest=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  assert.equal(manifest.skins.length,1); assert.equal(manifest.skins[0].joints.length,2);
  assert.deepEqual(manifest.animations.map(a=>a.name).sort(),['ProbeCast','ProbeIdle']);
  assert.ok(glb.length<100_000,'neutral probe budget');
  assert.ok(!manifest.buffers.some(b=>b.uri),'no external buffer dependency');
  assert.ok(!manifest.images?.some(b=>b.uri),'no external image dependency');
  assert.ok(!manifest.extensionsRequired?.includes('KHR_draco_mesh_compression'),'no unavailable compression dependency');
  server=await createServer({root,configFile:false,server:{host:'127.0.0.1',port:0},
    plugins:[{name:'isolated-test-fixture',configureServer(s){s.middlewares.use('/__pipeline_probe.glb',(_req,res)=>{
      res.setHeader('content-type','model/gltf-binary');res.end(glb);
    });}}]});
  await server.listen();
  const address=server.httpServer.address();
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  for (const [width,height] of [[1280,720],[844,390]]) {
    const context=await browser.newContext({viewport:{width,height}});
    try{
      const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:'+address.port+'/tests/fixtures/pipeline-probe.html');
      await page.waitForFunction(()=>typeof window.runProbe==='function');
      const report=await page.evaluate(()=>window.runProbe());
      assert.equal(report.three,'180'); assert.equal(report.triangles,80);assert.deepEqual(report.canvas,[width,height]);
      assert.deepEqual(errors,[]);
      console.log('PASS',width+'x'+height,JSON.stringify(report));
    }finally{await context.close();}
  }
}finally{await browser?.close();await server?.close();await rm(dir,{recursive:true,force:true});}
