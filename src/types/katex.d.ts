declare module 'katex/dist/contrib/auto-render.min.js' {
  interface RenderMathInElementOptions {
    delimiters?: Array<{
      left: string
      right: string
      display: boolean
    }>
    throwOnError?: boolean
    errorColor?: string
    macros?: Record<string, string>
    colorIsTextColor?: boolean
    strict?: boolean | string | Function
    trust?: boolean | Function
    fleqn?: boolean
    leqno?: boolean
    output?: string
  }

  function renderMathInElement(
    elem: HTMLElement,
    options?: RenderMathInElementOptions
  ): void

  export default renderMathInElement
}