interface ImportMetaEnv {
  // Optional Rybbit integration
  readonly PUBLIC_RYBBIT_URL?: string // full script src, `?siteId=` included
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
