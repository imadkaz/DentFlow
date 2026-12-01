let counter = 1000;

export function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}_${counter}`;
}