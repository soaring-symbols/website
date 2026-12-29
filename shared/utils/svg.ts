// A data URI for CSS or an <img>: double quotes become single ones and only
// the characters a URI can't hold are escaped, so it stays short and
// readable, unlike base64
export function svgToDataUri(svg: string) {
  const body = svg
    .replace(/"/g, "'")
    .replace(/[\r\n%#()<>?[\\\]^`{|}]/g, encodeURIComponent)

  return `data:image/svg+xml,${body}`
}
