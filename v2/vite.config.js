import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({
  build:{rollupOptions:{input:{calibration:resolve(import.meta.dirname,'index.html'),battle:resolve(import.meta.dirname,'battle.html')}}}
});
