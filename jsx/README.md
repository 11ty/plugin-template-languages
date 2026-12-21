# `@11ty/eleventy-plugin-jsx`

Adds support for JSX and TSX template files in Eleventy v3.0 and newer.

- 11ty Docs https://www.11ty.dev/docs/languages/jsx/
- `tsx` package: https://tsx.is
- `jsx-async-runtime` package: https://github.com/jeasx/jsx-async-runtime
- `react-dom` package: https://www.npmjs.com/package/react-dom
- `preact-render-to-string` package: https://github.com/preactjs/preact-render-to-string

## Installation

```sh
npm install @11ty/eleventy-plugin-jsx
```

Add to your configuration file:

```js
import jsxPlugin from "@11ty/eleventy-plugin-jsx";

export default function ($config) {
	$config.addPlugin(jsxPlugin);
}
```

This plugin requires ESM: your project `package.json` must contain `"type": "module"`.

Add a `tsconfig.json` to your project root. Its `jsxImportSource` sets the JSX runtime, and `allowJs` applies it to `.jsx` files too:

```json
{
	"compilerOptions": {
		"allowJs": true,
		"jsx": "react-jsx",
		"jsxImportSource": "jsx-async-runtime"
	}
}
```

The plugin picks the matching renderer from the same `jsxImportSource`:

| `jsxImportSource` | Renderer | Install |
| --- | --- | --- |
| `jsx-async-runtime` (default) | `jsxToString` | (included) |
| `react` | `renderToStaticMarkup` from `react-dom/server` | `react react-dom` |
| `preact` | `renderToStringAsync` from `preact-render-to-string` | `preact preact-render-to-string` |

For any other runtime, pass a `render` function that takes the JSX node and returns a string or a Promise for one:

```js
$config.addPlugin(jsxPlugin, {
	render: (node) => myRenderer(node),
});
```

With React 19, use `prerender` to wait for data loaded with `use()` inside `<Suspense>` (the default `renderToStaticMarkup` outputs the fallback instead):

```js
import { prerender } from "react-dom/static";

$config.addPlugin(jsxPlugin, {
	render: async (node) => {
		let { prelude } = await prerender(node);
		return new Response(prelude).text();
	},
});
```

Without a `tsconfig.json`, the plugin uses `jsx-async-runtime`; add these comments to the top of each `.jsx` and `.tsx` file:

```jsx
/** @jsxRuntime automatic */
/** @jsxImportSource jsx-async-runtime */
```

## How it works

Eleventy template files ending in `.jsx` or `.tsx` will be processed by this plugin, by means of the [`tsx` project](https://tsx.is). `tsx` turns the template into JSX nodes using the [`esbuild`](https://esbuild.github.io) package.

Every `.jsx` and `.tsx` file in your input directory is built as a template, so keep client-side components in `_includes`, outside the input directory, or in an ignored path (e.g. `$config.ignores.add("**/*.client.jsx")`).

Templates render on the server only. No JavaScript is sent to the browser.

## Templates

Templates work like [`11ty.js` JavaScript templates](https://www.11ty.dev/docs/languages/javascript/): export a function (or a class with a `render` method), plus optional `data`. The function is called with the data cascade, and with JavaScript Template Functions as `this`:

```jsx
export const data = { title: "Possums" };

export default function ({ title }) {
	return <h1>{this.slugify(title)}</h1>;
}
```

Eleventy calls this function directly, so hooks (`useState`, `use()`) only work in the components it renders, not in the function itself. Pass `page`, data and filters to nested components as props.

To add content to a [bundle](https://www.11ty.dev/docs/plugins/bundle/), use a `bundle` export with a `render` export (not a default export):

```jsx
export const bundle = {
	head: `<meta name="description" content="Website about possums">`,
};

export function render() {
	return <h1>Possums</h1>;
}
```

This needs a `head` bundle (`$config.addBundle("head")`), output in a layout with `{% getBundle "head" %}`.

### Layouts

Here is an example of a `MainLayout.jsx` template with `jsx-async-runtime`:

```jsx
import { html } from "jsx-async-runtime";

export function render({ name, content }) {
	return (
		<body>
			<h1>{name}</h1>
			<div>{html(content)}</div>
		</body>
	);
}
```

Text is HTML-escaped. Since `content` is a string of HTML, wrap it in `html()` to output it as is. With React or Preact, use `dangerouslySetInnerHTML` instead:

```jsx
export function render({ name, content }) {
	return (
		<body>
			<h1>{name}</h1>
			<div dangerouslySetInnerHTML={{ __html: content }} />
		</body>
	);
}
```

Front matter is not supported in `.jsx` and `.tsx` files. Use a `data` export instead.
