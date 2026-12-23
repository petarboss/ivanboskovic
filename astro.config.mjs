import { defineConfig } from 'astro/config';

// Static site: three language versions of one page, plus a privacy page per language.
export default defineConfig({
	site: 'https://ivanboskovic.com',
	output: 'static',
	trailingSlash: 'always',
	compressHTML: true,
	devToolbar: { enabled: false },
	build: {
		format: 'directory',
		// styles and scripts always go to separate files, never inline: the site is served with a
		// Content-Security-Policy that allows only files from the site itself (cloudflare/_headers)
		inlineStylesheets: 'never',
	},
	vite: {
		build: { assetsInlineLimit: 0 },
	},
});
