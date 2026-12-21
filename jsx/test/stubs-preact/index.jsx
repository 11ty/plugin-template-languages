/** @jsxRuntime automatic */
/** @jsxImportSource preact */
import Child from "./_includes/child.jsx";

export const data = {
	title: "Possums",
	permalink: "/possums/",
};

export default function Page({ title, page }) {
	return (
		<main>
			<h1>{title}</h1>
			<p>{page.url}</p>
			<Child label={this.upper("hello")} />
		</main>
	);
}
