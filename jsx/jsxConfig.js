import "tsx/esm";
import { getTsconfig, parseTsconfig } from "get-tsconfig";

const RENDERERS = {
	"jsx-async-runtime": async () => (await import("jsx-async-runtime")).jsxToString,
	react: async () => (await import("react-dom/server")).renderToStaticMarkup,
	preact: async () => (await import("preact-render-to-string")).renderToStringAsync,
};

// Uses the same tsconfig lookup as tsx so the renderer matches the JSX transform.
function getJsxImportSource() {
	let path = process.env.TSX_TSCONFIG_PATH;
	let tsconfig = path ? parseTsconfig(path) : getTsconfig()?.config;
	return tsconfig?.compilerOptions?.jsxImportSource ?? "jsx-async-runtime";
}

async function getRenderer() {
	let source = getJsxImportSource();
	if (!RENDERERS[source]) {
		throw new Error(
			`No renderer for jsxImportSource "${source}". Pass one with \`addPlugin(jsxPlugin, { render })\`.`,
		);
	}
	return RENDERERS[source]();
}

export default function (eleventyConfig, options = {}) {
	let renderer = options.render ? Promise.resolve(options.render) : undefined;

	eleventyConfig.addTemplateFormats(["jsx", "tsx"]);

	eleventyConfig.addExtension(["jsx", "tsx"], {
		key: "11ty.js",
		read: false,
		compile: function () {
			return async function (data) {
				let content = await this.defaultRenderer(data);
				// Plain strings pass through so their HTML is not escaped.
				if (typeof content === "string") {
					return content;
				}
				renderer ??= getRenderer();
				let render = await renderer;
				return render(content);
			};
		},
	});
}
