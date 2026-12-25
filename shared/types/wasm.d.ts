// Nitro compiles these at build time (`wasm` in nuxt.config.ts)
declare module '*.wasm?module' {
  const module: WebAssembly.Module
  export default module
}
