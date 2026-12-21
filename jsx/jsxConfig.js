import module from "node:module";
import { find } from "@11ty/dependency-tree";

import { initialize, load } from "./loader.js";

const RENDERERS = {
	"jsx-async-runtime": async () => (await import("jsx-async-runtime")).jsxToString,
	react: async () => (await import("react-dom/server")).renderToStaticMarkup,
	preact: async () => (await import("preact-render-to-string")).renderToStringAsync,
};

let registeredSource;

export default function (eleventyConfig, options = {}) {
	let { jsxImportSource = "jsx-async-runtime" } = options;
	if (!options.render && !RENDERERS[jsxImportSource]) {
		throw new Error(
			`No renderer for jsxImportSource "${jsxImportSource}". Pass one with \`addPlugin(jsxPlugin, { render })\`.`,
		);
	}

	// Loader hooks apply to the whole process and can’t be replaced.
	if (!registeredSource) {
		// `registerHooks` runs in-thread (Node 22.15+), `register` is deprecated but works back to Node 18.19.
		if (module.registerHooks) {
			initialize({ jsxImportSource });
			module.registerHooks({ load });
		} else {
			module.register("./loader.js", import.meta.url, { data: { jsxImportSource } });
		}
		process.setSourceMapsEnabled(true);
		registeredSource = jsxImportSource;
	} else if (registeredSource !== jsxImportSource) {
		throw new Error(
			`jsxImportSource is already "${registeredSource}" in this process. Restart to use "${jsxImportSource}".`,
		);
	}

	let renderer = options.render ? Promise.resolve(options.render) : undefined;

	eleventyConfig.addTemplateFormats(["jsx", "tsx"]);

	eleventyConfig.addExtension(["jsx", "tsx"], {
		key: "11ty.js",
		read: false,
		compile: async function (str, inputPath) {
			try {
				this.addDependencies(inputPath, await find(inputPath));
			} catch {
				// Dependencies only affect watch mode, so a parse failure shouldn’t fail the build.
			}

			return async function (data) {
				let content = await this.defaultRenderer(data);
				// Plain strings pass through so their HTML is not escaped.
				if (typeof content === "string") {
					return content;
				}
				renderer ??= RENDERERS[jsxImportSource]();
				let render = await renderer;
				return render(content);
			};
		},
	});
}
