/** @jsxRuntime automatic */
/** @jsxImportSource preact */
import { useState } from "preact/hooks";

export default function Child({ label }) {
	let [count] = useState(2);
	return <p class="child">{label} {count}</p>;
}
