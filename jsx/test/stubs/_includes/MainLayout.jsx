/** @jsxRuntime automatic */
/** @jsxImportSource jsx-async-runtime */
import { html } from "jsx-async-runtime";

export function render({ name, content }) {
	return (
		<body>
			<h1>{name}</h1>
			<div>{html(content)}</div>
		</body>
	);
}
