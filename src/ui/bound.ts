//ultra-light-js 1.9.0 binds a function given to `className` or `style`, but its JSX types only accept the static value
export const bound = (read: () => string) => {
  return read as unknown as string;
};
