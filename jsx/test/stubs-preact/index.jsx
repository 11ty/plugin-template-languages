/** @jsxRuntime automatic */
/** @jsxImportSource preact */
export const data = {
	layout: "Layout.jsx",
	names: ["Ada", "<Grace>"],
};

export function render({ names }) {
	return (
		<ul>
			{names.map((name) => (
				<li key={name}>{name}</li>
			))}
		</ul>
	);
}
