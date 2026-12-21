import { strictEqual } from "node:assert";
import { test } from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";

import Eleventy from "@11ty/eleventy";

import JsxPlugin from "../jsxConfig.js";

const dirname = path.dirname(fileURLToPath(import.meta.url));

function getEleventy(stubs, config = () => {}) {
	return new Eleventy(path.join(dirname, stubs), undefined, {
		quietMode: true,
		config: (eleventyConfig) => {
			eleventyConfig.addPlugin(JsxPlugin, { jsxImportSource: "preact" });
			config(eleventyConfig);
		},
	});
}

test("Preact page with data, functions and child components", async function () {
	let [result] = await getEleventy("stubs-preact", (eleventyConfig) => {
		eleventyConfig.addFilter("upper", (str) => str.toUpperCase());
	}).toJSON();
	strictEqual(result.url, "/possums/");
	strictEqual(result.content, `<main><h1>Possums</h1><p>/possums/</p><p class="child">HELLO 2</p></main>`);
});

test("bundle export adds to the head bundle", async function () {
	let [result] = await getEleventy("stubs-preact-head", (eleventyConfig) => {
		eleventyConfig.addPlugin((pluginConfig) => pluginConfig.addBundle("head"));
	}).toJSON();
	strictEqual(
		result.content,
		`<head><meta name="description" content="Website about possums"></head>\n<body><h1>Possums</h1></body>\n`,
	);
});

test("Preact component as a layout", async function () {
	let [result] = await getEleventy("stubs-preact-layout").toJSON();
	strictEqual(result.content, `<article><h1>Markdown</h1><div><h1>Hi</h1>\n</div></article>`);
});

test("TSX components", async function () {
	let [result] = await getEleventy("stubs-preact-tsx").toJSON();
	strictEqual(result.content, `<ul><li>a</li><li>b</li></ul>`);
});

test("Imported components are template dependencies", async function () {
	let elev = getEleventy("stubs-preact", (eleventyConfig) => {
		eleventyConfig.addFilter("upper", (str) => str.toUpperCase());
	});
	await elev.toJSON();
	let template = path.relative(".", path.join(dirname, "stubs-preact/index.jsx"));
	let child = path.relative(".", path.join(dirname, "stubs-preact/_includes/child.jsx"));

	strictEqual(elev.eleventyConfig.usesGraph.isFileUsedBy(template, child), true);
});
