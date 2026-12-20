export const Icon = ({ size, style, d }: { size: number; style?: string; d: string[] }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="square"
      stroke-linejoin="miter"
      aria-hidden="true"
      style={`flex:none;vertical-align:-0.15em;${style ?? ""}`}
    >
      {d.map((path) => {
        return <path d={path} />;
      })}
    </svg>
  );
};
