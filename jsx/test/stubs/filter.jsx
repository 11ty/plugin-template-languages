/** @jsxRuntime automatic */
/** @jsxImportSource jsx-async-runtime */
export const data = { title: "Possums Rule" };

export function render({ title }) {
	return <p>{this.slugify(title)}</p>;
}
