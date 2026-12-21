import { strictEqual } from "node:assert";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import Eleventy from "@11ty/eleventy";
import { prerender } from "react-dom/static";

import JsxPlugin from "../jsxConfig.js";

const input = fileURLToPath(new URL("./stubs-react/", import.meta.url));

async function getTestResults(pluginOptions) {
	let elev = new Eleventy(input, undefined, {
		quietMode: true,
		config: (eleventyConfig) => {
			eleventyConfig.addPlugin(JsxPlugin, { jsxImportSource: "react", ...pluginOptions });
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
