/** @jsxRuntime automatic */
/** @jsxImportSource react */
import { Suspense, use } from "react";

const message = new Promise((resolve) => setTimeout(() => resolve("Loaded"), 10));

function Message() {
	return <p>{use(message)}</p>;
}

export function render() {
	return (
		<Suspense fallback={<p>Loading</p>}>
			<Message />
		</Suspense>
	);
}
