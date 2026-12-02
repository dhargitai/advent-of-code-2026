import { parseArgs } from "util";

export function getArg(argumentName: string, defaultValue?: string) {
  const { values } = parseArgs({
    args: Bun.argv,
    options: {
      [argumentName]: {
        type: "string",
      },
    },
    strict: true,
    allowPositionals: true,
  });

  if (!values?.[argumentName] && defaultValue === undefined) {
    throw new Error(`Required argument is missing: ${argumentName}`);
  }

  return (values?.[argumentName] ?? defaultValue) as string;
}
