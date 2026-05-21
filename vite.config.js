import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-images',
      configureServer(server) {
        server.middlewares.use('/images', (req, res, next) => {
          const filePath = path.join(__dirname, '..', 'images', req.url.split('?')[0]);
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const ext = path.extname(filePath).toLowerCase();
            const mimeTypes = {
              '.jpg': 'image/jpeg',
              '.jpeg': 'image/jpeg',
              '.png': 'image/png',
              '.gif': 'image/gif',
              '.svg': 'image/svg+xml'
            };
            res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
            fs.createReadStream(filePath).pipe(res);
          } else {
            next();
          }
        })

        // Upload middleware
        server.middlewares.use('/upload-image', (req, res) => {
          if (req.method === 'POST') {
            let body = '';
            req.on('data', chunk => body += chunk.toString());
            req.on('end', () => {
              try {
                const { image, folder, filename } = JSON.parse(body);
                const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
                const ext = path.extname(filename) || '.jpg';
                const newName = Date.now() + Math.floor(Math.random() * 1000) + ext;
                const targetDir = path.join(__dirname, '..', 'images', folder);
                
                if (!fs.existsSync(targetDir)) {
                  fs.mkdirSync(targetDir, { recursive: true });
                }
                
                const filePath = path.join(targetDir, newName);
                fs.writeFileSync(filePath, base64Data, 'base64');
                
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ url: `images/${folder}/${newName}` }));
              } catch (e) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: e.message }));
              }
            });
            return;
          }
        });
      }
    }
  ],
  server: {
    proxy: {
      '/supabase': {
        target: 'https://gbxnaapahnbnowhiizyw.supabase.co',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/supabase/, '')
      }
    }
  }
})
