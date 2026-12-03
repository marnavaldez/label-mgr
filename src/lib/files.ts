/** Saves a blob through a temporary link. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Prints an image on a 4×6 in page, scaled to fit, from a hidden iframe. */
export function printLabel(blob: Blob) {
  const url = URL.createObjectURL(blob)
  const frame = document.createElement('iframe')
  frame.style.position = 'fixed'
  frame.style.width = '0'
  frame.style.height = '0'
  frame.style.border = '0'
  document.body.appendChild(frame)

  const doc = frame.contentDocument!
  doc.open()
  doc.write(`<!DOCTYPE html><html><head><style>
    @page { size: 4in 6in; margin: 0 }
    html, body { margin: 0 }
    img { display: block; width: 4in; height: 6in; object-fit: contain }
  </style></head><body><img src="${url}"></body></html>`)
  doc.close()

  const img = doc.querySelector('img')!
  img.onload = () => {
    frame.contentWindow!.focus()
    frame.contentWindow!.print()
    setTimeout(() => {
      frame.remove()
      URL.revokeObjectURL(url)
    }, 1000)
  }
}

export const isPdf = (file: File) =>
  file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

/** "envio_123.pdf" -> "envio_123_4x6.png" */
export const outputName = (file: File) => file.name.replace(/\.pdf$/i, '') + '_4x6.png'
