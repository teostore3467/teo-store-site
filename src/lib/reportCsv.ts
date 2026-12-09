// CSV exports deliberately accept scalar, allow-listed fields only.
export type CsvValue = string | number | boolean | null | undefined
export function csvCell(value: CsvValue): string {
  let text = value == null ? '' : typeof value === 'number' && !Number.isFinite(value) ? '' : String(value)
  // Prevent spreadsheet formula evaluation, including leading whitespace/control characters.
  if (typeof value === 'string' && (/^[\s\u0000-\u001f]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text))) text = "'" + text
  return '"' + text.replace(/"/g, '""') + '"'
}
export function csvText(rows: readonly (readonly CsvValue[])[]): string {
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
}
export function downloadReportCsv(name: string, rows: readonly (readonly CsvValue[])[]): void {
  const url = URL.createObjectURL(new Blob([csvText(rows)], {type:'text/csv;charset=utf-8'}))
  const a = document.createElement('a')
  a.href = url
  a.download = name.replace(/[^a-zA-Z0-9_.-]/g, '_') + '.csv'
  document.body.append(a)
  try { a.click() } finally { a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30000) }
}
