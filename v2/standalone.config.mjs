import {defineConfig,mergeConfig} from 'vite';
import base from './vite.config.js';
import {resolve} from 'node:path';
export default defineConfig(mergeConfig(base,{build:{outDir:resolve(import.meta.dirname,'dist-standalone'),emptyOutDir:true,assetsInlineLimit:10000000,modulePreload:false,rollupOptions:{input:{calibration:resolve(import.meta.dirname,'index.html'),battle:resolve(import.meta.dirname,'battle.html')}}}}));
