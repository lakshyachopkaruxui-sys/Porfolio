import {build} from 'esbuild';
import path from 'node:path';
import fs from 'node:fs/promises';

// Resolve query-versioned imports to one module instance. Keep chunks beside
// their original modules so relative asset URLs keep the same base.
export async function bundleStudio(publicRoot) {
  const root=path.join(publicRoot,'normal-portfolio');
  const names=['portfolio','case-reader','welcome-entry','mode-entry','library-demo','studio-motion','section-navigation'];
  const {outputFiles,metafile}=await build({
    absWorkingDir:root, entryPoints:names.map(n=>n+'.js'),outdir:root,
    entryNames:'studio-entry-[name]-[hash]',chunkNames:'studio-part-[hash]',
    write:false,metafile:true,bundle:true,splitting:true,format:'esm',
    target:['es2022','safari16'],minify:true,legalComments:'inline',
    plugins:[{name:'local-versions',setup(b){
      b.onResolve({filter:/^\.{1,2}\/.*\.m?js\?v=/},args=>({
        path:path.resolve(args.resolveDir,args.path.split('?')[0])
      }));
    }}]
  });
  const current=new Set(outputFiles.map(out=>path.basename(out.path)));
  for (const name of await fs.readdir(root)) {
    if (/^studio-(?:entry-[\w-]+|part)-[A-Z0-9]{8}\.js$/.test(name) && !current.has(name)) await fs.unlink(path.join(root,name));
  }
  await Promise.all(outputFiles.map(out=>fs.writeFile(out.path,out.contents)));
  const entries=Object.fromEntries(Object.entries(metafile.outputs).filter(([,info])=>info.entryPoint).map(([file,info])=>[info.entryPoint,file]));
  const initial=new Set();
  function walk(file) {
    for(const item of metafile.outputs[file].imports) {
      if(item.kind!=='import-statement'||initial.has(item.path))continue;
      initial.add(item.path);
      walk(item.path);
    }
  }
  for(const name of names) {
    if(!entries[name+'.js']) throw Error('Unresolved entry '+name);
    if(name!=='case-reader')walk(entries[name+'.js']);
  }
  return html=>{
    html=html.replace(/<link data-studio-preload[^>]*>\s*/g,'');
    for(const name of names) {
      const re=new RegExp('\\./(?:studio-entry-)?'+name+'(?:-[A-Z0-9]{8})?\\.js(?:\\?v=[\\w-]+)?(?=["\\x27])','g');
      if(!html.match(re))throw Error('Missing script reference for '+name);
      html=html.replace(re,'./'+entries[name+'.js']);
    }
    const hints=Array.from(initial,file=>`<link data-studio-preload rel="modulepreload" href="./${file}">`);
    return html.replace('<title>',hints.join('\n')+'\n<title>');
  };
}
