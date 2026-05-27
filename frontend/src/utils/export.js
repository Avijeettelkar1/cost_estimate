export function downloadCSV(items, originalFileName) {
  const headers = [
    'part_number', 'description', 'quantity', 'unit', 'material',
    'supplier', 'unit_cost_eur', 'total_cost_eur', 'cost_driver',
    'confidence', 'cost_flag',
  ]

  const rows = items.map(item =>
    headers.map(h => {
      const val = item[h] ?? ''
      if (String(val).includes(',') || String(val).includes('"') || String(val).includes('\n')) {
        return `"${String(val).replace(/"/g, '""')}"`
      }
      return val
    }).join(',')
  )

  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = originalFileName
    ? `estimated_${originalFileName.replace(/\.(csv|xlsx|xls)$/i, '')}.csv`
    : 'bom_estimates.csv'
  a.click()
  URL.revokeObjectURL(url)
}
