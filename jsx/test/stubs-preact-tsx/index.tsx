/** @jsxRuntime automatic */
/** @jsxImportSource preact */
type Props = { items: string[] };

export const data = { items: ["a", "b"] };

export default function List({ items }: Props) {
	return <ul>{items.map((item) => <li>{item}</li>)}</ul>;
}
