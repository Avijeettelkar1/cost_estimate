import { useState } from 'react'

const FLAG_CONFIG = {
  normal: {
    bg: '#f0fdf4', color: '#166534', border: '#bbf7d0',
    label: 'Normal', dot: '#22c55e',
  },
  review: {
    bg: '#fffbeb', color: '#92400e', border: '#fde68a',
    label: 'Review', dot: '#f59e0b',
  },
  critical: {
    bg: '#fef2f2', color: '#991b1b', border: '#fecaca',
    label: 'Critical', dot: '#ef4444',
  },
}

const CONFIDENCE_COLOR = {
  high: '#16a34a',
  medium: '#d97706',
  low: '#dc2626',
}

export default function CostTable({ items }) {
  const [sortCol, setSortCol] = useState('total_cost_eur')
  const [sortDir, setSortDir] = useState('desc')
  const [filter, setFilter] = useState('all')

  function toggleSort(col) {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortCol(col)
      setSortDir('desc')
    }
  }

  const filtered = items.filter(item =>
    filter === 'all' ? true : item.cost_flag === filter
  )

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortCol] ?? ''
    const bv = b[sortCol] ?? ''
    if (typeof av === 'number') {
      return sortDir === 'asc' ? av - bv : bv - av
    }
    return sortDir === 'asc'
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av))
  })

  const filterCounts = {
    all: items.length,
    normal: items.filter(i => i.cost_flag === 'normal').length,
    review: items.filter(i => i.cost_flag === 'review').length,
    critical: items.filter(i => i.cost_flag === 'critical').length,
  }

  const cols = [
    { key: 'part_number', label: 'Part #', sortable: true },
    { key: 'description', label: 'Description', sortable: true },
    { key: 'quantity', label: 'Qty', sortable: true },
    { key: 'unit', label: 'Unit', sortable: false },
    { key: 'material', label: 'Material', sortable: true },
    { key: 'unit_cost_eur', label: 'Unit Cost (€)', sortable: true },
    { key: 'total_cost_eur', label: 'Total Cost (€)', sortable: true },
    { key: 'cost_driver', label: 'Cost Driver', sortable: false },
    { key: 'confidence', label: 'Confidence', sortable: true },
    { key: 'cost_flag', label: 'Flag', sortable: true },
  ]

  function SortIcon({ col }) {
    if (sortCol !== col) return <span style={{ color: '#cbd5e1', marginLeft: 4 }}>↕</span>
    return <span style={{ color: '#2563eb', marginLeft: 4 }}>{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div style={{ background: 'white', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
      {/* Filter bar */}
      <div style={{
        padding: '14px 20px',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginRight: 4 }}>Filter:</span>
        {['all', 'normal', 'review', 'critical'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '4px 14px', fontSize: 12, fontWeight: 600,
              border: filter === f
                ? `1px solid ${f === 'all' ? '#2563eb' : FLAG_CONFIG[f]?.border || '#2563eb'}`
                : '1px solid #e2e8f0',
              borderRadius: 20,
              background: filter === f
                ? (f === 'all' ? '#eff6ff' : FLAG_CONFIG[f]?.bg || '#eff6ff')
                : 'white',
              color: filter === f
                ? (f === 'all' ? '#2563eb' : FLAG_CONFIG[f]?.color || '#2563eb')
                : '#64748b',
              cursor: 'pointer',
            }}
          >
            {f === 'all' ? 'All' : FLAG_CONFIG[f].label} ({filterCounts[f]})
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {cols.map(col => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && toggleSort(col.key)}
                  style={{
                    padding: '10px 14px',
                    textAlign: 'left',
                    fontWeight: 600,
                    color: '#475569',
                    borderBottom: '1px solid #e2e8f0',
                    whiteSpace: 'nowrap',
                    cursor: col.sortable ? 'pointer' : 'default',
                    userSelect: 'none',
                  }}
                >
                  {col.label}
                  {col.sortable && <SortIcon col={col.key} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((item, idx) => {
              const flag = FLAG_CONFIG[item.cost_flag] || FLAG_CONFIG.normal
              return (
                <tr
                  key={idx}
                  style={{
                    background: idx % 2 === 0 ? 'white' : '#fafafa',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <td style={{ padding: '10px 14px', fontFamily: 'monospace', color: '#1e293b' }}>
                    {item.part_number}
                  </td>
                  <td style={{ padding: '10px 14px', color: '#1e293b', maxWidth: 200 }}>
                    {item.description}
                  </td>
                  <td style={{ padding: '10px 14px', color: '#475569', textAlign: 'right' }}>
                    {item.quantity}
                  </td>
                  <td style={{ padding: '10px 14px', color: '#64748b' }}>
                    {item.unit}
                  </td>
                  <td style={{ padding: '10px 14px', color: '#475569' }}>
                    {item.material}
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 500, color: '#1e293b' }}>
                    €{Number(item.unit_cost_eur).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: '#1e293b' }}>
                    €{Number(item.total_cost_eur).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td style={{ padding: '10px 14px', color: '#64748b', maxWidth: 180, fontSize: 12 }}>
                    {item.cost_driver}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{
                      color: CONFIDENCE_COLOR[item.confidence] || '#64748b',
                      fontWeight: 600, fontSize: 12,
                    }}>
                      {item.confidence}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      padding: '3px 10px', borderRadius: 20,
                      background: flag.bg, color: flag.color,
                      border: `1px solid ${flag.border}`,
                      fontSize: 11, fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}>
                      <span style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: flag.dot, display: 'inline-block',
                      }} />
                      {flag.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {sorted.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
            No items match this filter.
          </div>
        )}
      </div>
    </div>
  )
}
