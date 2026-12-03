// jsdom's Blob/File has no text(); the loader reads dropped files with it. Back it with FileReader.
if (typeof Blob !== 'undefined' && typeof Blob.prototype.text !== 'function') {
  Blob.prototype.text = function (this: Blob) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsText(this)
    })
  }
}

// jsdom has no Canvas 2D; @hpcc-js/wasm-graphviz >=1.32 measures label text with one. Width is
// approximated from the character count — good enough for layout in tests, not pixel-exact.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function (type: string) {
    if (type !== '2d') return null
    let font = '10px sans-serif'
    return {
      get font() { return font },
      set font(v: string) { font = v },
      measureText(text: string) {
        const px = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 10)
        return { width: text.length * px * 0.6 }
      },
    }
  } as unknown as HTMLCanvasElement['getContext']
}
