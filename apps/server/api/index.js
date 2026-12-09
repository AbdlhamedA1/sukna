// Vercel serverless function entry point.
// `npm run build` compiles src/serverless.ts to dist/serverless.js; this file
// only re-exports that handler, and vercel.json rewrites every path here.
export { default } from '../dist/serverless.js';
