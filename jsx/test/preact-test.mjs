import { strictEqual } from "node:assert";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import Eleventy from "@11ty/eleventy";

const input = fileURLToPath(new URL("./stubs-preact/", import.meta.url));
// The plugin reads this to pick the renderer; stubs use pragmas because tsx on Node 18 ignores a runtime change.
process.env.TSX_TSCONFIG_PATH = `${input}tsconfig.json`;
const { default: JsxPlugin } = await import("../jsxConfig.js");

test("Preact renderer from jsxImportSource", async function () {
	let elev = new Eleventy(input, undefined, {
		config: (eleventyConfig) => {
			eleventyConfig.addPlugin(JsxPlugin);
		},
	});
	let [result] = await elev.toJSON();

	strictEqual(result.content, "<body><ul><li>Ada</li><li>&lt;Grace></li></ul></body>");
});
