import { defineConfig } from 'astro/config';
import { minify } from 'vite';

// The site's script is asked for by its address (`?url` in src/layouts/Base.astro), so the build would copy it as it
// is written, comments and all. Here it is made small like any other script of a build.
const smallScript = {
	name: 'small-site-script',
	apply: 'build',
	async generateBundle(_, bundle) {
		for (const file of Object.values(bundle)) {
			if (file.type !== 'asset' || !/(^|\/)(site|v2)\.[\w-]+\.js$/.test(file.fileName)) continue;
			const { code, errors } = await minify(file.fileName, String(file.source), { module: true });
			if (errors.length) throw new Error(`${file.fileName}: ${errors[0].message}`);
			file.source = code;
		}
	},
};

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
		plugins: [smallScript],
	},
});
