import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { mdsvex } from 'mdsvex';
export default {
  plugins: [
    sveltekit({ extensions: ['.svelte', '.svx'], preprocess: [mdsvex({ extensions: ['.svx'], layout: { runbook: new URL('./src/lib/layouts/runbook.svelte', import.meta.url).pathname } })], adapter: adapter({ strict: false }), inlineStyleThreshold: 1e6, prerender: { entries: ['*'] } }),
  ],
};
