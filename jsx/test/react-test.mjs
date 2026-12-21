import { strictEqual } from "node:assert";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import Eleventy from "@11ty/eleventy";

const input = fileURLToPath(new URL("./stubs-react/", import.meta.url));
// Set before the plugin imports tsx, which reads it once.
process.env.TSX_TSCONFIG_PATH = `${input}tsconfig.json`;
const { default: JsxPlugin } = await import("../jsxConfig.js");

test("React renderer from jsxImportSource", async function () {
	let elev = new Eleventy(input, undefined, {
		config: (eleventyConfig) => {
			eleventyConfig.addPlugin(JsxPlugin);
		},
	});
	let [result] = await elev.toJSON();

	strictEqual(result.content, "<body><ul><li>Ada</li><li>&lt;Grace&gt;</li></ul></body>");
});
