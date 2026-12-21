import { strictEqual } from "node:assert";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import Eleventy from "@11ty/eleventy";
import { prerender } from "react-dom/static";

const input = fileURLToPath(new URL("./stubs-react/", import.meta.url));
// The plugin reads this to pick the renderer; stubs use pragmas because tsx on Node 18 ignores a runtime change.
process.env.TSX_TSCONFIG_PATH = `${input}tsconfig.json`;
const { default: JsxPlugin } = await import("../jsxConfig.js");

async function getTestResults(pluginOptions) {
	let elev = new Eleventy(input, undefined, {
		quietMode: true,
		config: (eleventyConfig) => {
			eleventyConfig.addPlugin(JsxPlugin, pluginOptions);
		},
	});
	return elev.toJSON();
}

test("React renderer from jsxImportSource", async function () {
	let results = await getTestResults();
	let index = results.find((entry) => entry.url === "/");
	let suspense = results.find((entry) => entry.url === "/suspense/");

	strictEqual(index.content, "<body><ul><li>Ada</li><li>&lt;Grace&gt;</li></ul></body>");
	strictEqual(suspense.content, "<p>Loading</p>");
});

test("React prerender with the render option", async function () {
	let results = await getTestResults({
		render: async (node) => {
			let { prelude } = await prerender(node);
			return new Response(prelude).text();
		},
	});
	let suspense = results.find((entry) => entry.url === "/suspense/");

	strictEqual(suspense.content, "<!--$--><p>Loaded</p><!--/$-->");
});
