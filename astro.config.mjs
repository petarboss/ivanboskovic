import { defineConfig } from 'astro/config';
import { minify } from 'vite';

// The site's two scripts are asked for by their addresses (`?url` in src/layouts/Base.astro), so the build would copy
// them as they are written, comments and all. Here they are made small like any other script of a build: site.js is a
// module, theme.js a plain script.
const scripts = { site: true, theme: false };
const smallScript = {
	name: 'small-site-script',
	apply: 'build',
	async generateBundle(_, bundle) {
		for (const file of Object.values(bundle)) {
			const name = /(?:^|\/)(\w+)\.[\w-]+\.js$/.exec(file.fileName)?.[1];
			if (file.type !== 'asset' || !Object.hasOwn(scripts, name ?? '')) continue;
			const { code, errors } = await minify(file.fileName, String(file.source), { module: scripts[name] });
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
