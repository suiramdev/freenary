export const isTyped = (typed: string[], value: string): boolean => {
  const index = typed.indexOf(value);

  if (index === -1) {
    return false;
  }

  typed.splice(0, index);

  return true;
};
