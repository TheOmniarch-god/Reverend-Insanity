// Build a single-file Edge entry for deployment tools that accept only source text.
// NPM imports stay pinned and external; Supabase's bundler must include the WASM
// asset referenced by import.meta.resolve. A successful build is not proof of that.
const esbuild = require('esbuild');
const path = require('path');
const versions = {
  '@imagemagick/magick-wasm': 'npm:@imagemagick/magick-wasm@0.0.46',
  '@supabase/supabase-js': 'npm:@supabase/supabase-js@2.119.2',
};
(async () => {
  const result = await esbuild.build({
    entryPoints: [path.join(__dirname, 'edge.ts')], bundle: true, write: false,
    format: 'esm', platform: 'neutral', target: 'es2022',
    plugins: [{name: 'pinned-deno-npm', setup(build) {
      build.onResolve({filter: /^@(?:imagemagick\/magick-wasm|supabase\/supabase-js)$/}, args => ({path: versions[args.path], external: true}));
    }}],
  });
  process.stdout.write(result.outputFiles[0].text);
})().catch(error => { console.error(error); process.exitCode = 1; });
