import { build, context } from 'esbuild'
import { cp, mkdir, copyFile, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
await mkdir('dist', { recursive: true })
await cp('static', 'dist', { recursive: true })
for (const name of ['inter', 'plus-jakarta-sans']) {
  const dir = 'node_modules/@fontsource-variable/' + name
  await copyFile(dir + '/files/' + name + '-latin-wght-normal.woff2', 'dist/' + name + '.woff2')
  await copyFile(dir + '/LICENSE', 'dist/' + name + '-LICENSE.txt')
}
for (const name of ['goal', 'covers'])
  await sharp('art/' + name + '.png')
    .webp({ quality: 90 })
    .toFile('dist/' + name + '.webp')
for (const size of [16, 32, 48, 128])
  await sharp('static/mark.svg', { density: 400 })
    .resize(size)
    .png()
    .toFile('dist/' + size + '.png')
const config = {
  external: ['*.woff2', '*.webp'],
  entryPoints: ['src/app.jsx', 'src/feed.js', 'src/worker.js'],
  bundle: true,
  outdir: 'dist',
  minify: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
}
await build(config)
const licenses = await Promise.all(
  ['react', 'react-dom', 'scheduler', 'lucide-react'].map(
    async (n) => n + '\n' + (await readFile('node_modules/' + n + '/LICENSE', 'utf-8')),
  ),
)
await writeFile('dist/licenses.txt', licenses.join('\n\n'))
if (process.argv.includes('--serve')) {
  const ctx = await context(config)
  await ctx.watch()
  const { port } = await ctx.serve({ servedir: 'dist', host: '127.0.0.1', port: 5173 })
  console.log('http://127.0.0.1:' + port)
}
