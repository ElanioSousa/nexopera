export function exportCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (value: string | number): string => {
    const text = String(value)
    const dangerous = /^[=+\-@]/.test(text) || /[\t\r]/.test(text)
    const quoted = /[",\n]/.test(text) || dangerous
    const escaped = quoted ? `"${text.replace(/"/g, '""')}"` : text
    return dangerous ? `'${escaped}` : escaped
  }

  const csv = [headers.map(escape).join(','), ...rows.map((row) => row.map(escape).join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}