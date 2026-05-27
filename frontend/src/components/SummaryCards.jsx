export default function SummaryCards({ summary }) {
  const cards = [
    {
      label: 'Total Estimated Cost',
      value: `€${summary.total_cost_eur.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: '💶',
      accent: '#2563eb',
      bg: '#eff6ff',
    },
    {
      label: 'BOM Line Items',
      value: summary.item_count,
      icon: '📋',
      accent: '#0891b2',
      bg: '#ecfeff',
    },
    {
      label: 'Critical Risk Items',
      value: summary.critical_count,
      icon: '🔴',
      accent: '#dc2626',
      bg: '#fef2f2',
    },
    {
      label: 'Items Needing Review',
      value: summary.review_count,
      icon: '🟡',
      accent: '#d97706',
      bg: '#fffbeb',
    },
  ]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: 14, marginBottom: 20,
    }}>
      {cards.map(card => (
        <div key={card.label} style={{
          background: card.bg,
          border: `1px solid ${card.accent}22`,
          borderLeft: `4px solid ${card.accent}`,
          borderRadius: 10,
          padding: '16px 18px',
        }}>
          <div style={{ fontSize: 22, marginBottom: 6 }}>{card.icon}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: card.accent }}>{card.value}</div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{card.label}</div>
        </div>
      ))}

      {/* Top cost item */}
      {summary.top_cost_item && (
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderLeft: '4px solid #7c3aed',
          borderRadius: 10,
          padding: '16px 18px',
          gridColumn: 'span 1',
        }}>
          <div style={{ fontSize: 22, marginBottom: 6 }}>👑</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>
            {summary.top_cost_item.description}
          </div>
          <div style={{ fontSize: 12, color: '#7c3aed', marginTop: 4, fontWeight: 600 }}>
            €{summary.top_cost_item.total_cost_eur?.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>Highest cost item</div>
        </div>
      )}
    </div>
  )
}
