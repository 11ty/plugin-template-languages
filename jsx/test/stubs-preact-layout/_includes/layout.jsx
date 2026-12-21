/** @jsxRuntime automatic */
/** @jsxImportSource preact */
export default function Layout({ title, content }) {
	return (
		<article>
			<h1>{title}</h1>
			<div dangerouslySetInnerHTML={{ __html: content }} />
		</article>
	);
}
