export function render({ content }) {
	return <body dangerouslySetInnerHTML={{ __html: content }} />;
}
