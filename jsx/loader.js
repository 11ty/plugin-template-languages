import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";

const EXTENSIONS = /\.([jt]sx)$/;

let jsxImportSource;

export function initialize(data) {
	jsxImportSource = data.jsxImportSource;
}

function compile({ source }, url, loader) {
	let sourcefile = fileURLToPath(url);
	let { code } = transformSync(String(source), {
		loader,
		format: "esm",
		jsx: "automatic",
		jsxImportSource,
		sourcefile,
		sourcemap: "inline",
	});
	return { format: "module", source: code, shortCircuit: true };
}

export function load(url, context, nextLoad) {
	// Eleventy adds a `_cache_bust` query to changed files.
	let { protocol, pathname } = new URL(url);
	let [, extension] = pathname.match(EXTENSIONS) ?? [];
	// Matches Node type stripping, which leaves packages alone.
	if (!extension || protocol !== "file:" || pathname.includes("/node_modules/")) {
		return nextLoad(url, context);
	}

	// A format lets Node read the file despite the unknown extension.
	let result = nextLoad(url, { ...context, format: "module" });
	// `registerHooks` passes a sync `nextLoad`, `register` an async one.
	return typeof result.then === "function"
		? result.then((loaded) => compile(loaded, url, extension))
		: compile(result, url, extension);
}
