export function casesFromFiles(globPattern: string, path: string) {
  return Array.from(
    new Bun.Glob(globPattern).scanSync(path),
  ).map((file) => [file, Number(file.match(/for-(\d+)\.txt$/)![1])] as const);
}

export function casesFromFilesWithStringOutput(globPattern: string, path: string) {
  return Array.from(
    new Bun.Glob(globPattern).scanSync(path),
  ).map((file) => [file, file.match(/for-(.+)\.txt$/)![1]] as const);
}
