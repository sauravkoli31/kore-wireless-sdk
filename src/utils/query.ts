type QueryValue = string | number | boolean | string[] | undefined;

export const toPascalCase = (key: string): string => key.charAt(0).toUpperCase() + key.slice(1);
export const toSnakeCase = (key: string): string => key.replace(/[A-Z]/g, char => `_${char.toLowerCase()}`);
export const toKebabCase = (key: string): string => key.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`);

/**
 * Builds query parameters from camelCase options, using the API's own naming.
 * Lists are sent as a repeated key.
 * @internal
 */
export function buildQuery(options: object, toName: (key: string) => string): URLSearchParams {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(options) as [string, QueryValue][]) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      query.append(toName(key), String(item));
    }
  }
  return query;
}
