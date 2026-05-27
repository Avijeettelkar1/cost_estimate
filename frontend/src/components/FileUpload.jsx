import { useState, useRef } from 'react'

export default function FileUpload({ onUpload }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) validateAndUpload(file)
  }

  function handleChange(e) {
    const file = e.target.files[0]
    if (file) validateAndUpload(file)
  }

  function validateAndUpload(file) {
    const allowed = ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel']
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      alert('Please upload a CSV or Excel file (.csv, .xlsx, .xls)')
      return
    }
    onUpload(file)
  }

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current.click()}
      style={{
        border: `2px dashed ${dragging ? '#2563eb' : '#cbd5e1'}`,
        borderRadius: 14,
        background: dragging ? '#eff6ff' : 'white',
        padding: '60px 32px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        style={{ display: 'none' }}
        onChange={handleChange}
      />
      <div style={{ fontSize: 44, marginBottom: 14 }}>📄</div>
      <p style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>
        Drop your BOM file here
      </p>
      <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 18 }}>
        Supports CSV and Excel (.xlsx, .xls) · Max 50 rows
      </p>
      <button
        onClick={e => { e.stopPropagation(); inputRef.current.click() }}
        style={{
          padding: '10px 24px',
          background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
          color: 'white', fontWeight: 600, fontSize: 14,
          border: 'none', borderRadius: 8, cursor: 'pointer',
        }}
      >
        Browse files
      </button>

      {/* Required columns hint */}
      <div style={{
        marginTop: 28, padding: '14px 20px',
        background: '#f8fafc', borderRadius: 10,
        border: '1px solid #e2e8f0',
        display: 'inline-block', textAlign: 'left',
      }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
          Required columns in your file:
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['part_number', 'description', 'quantity', 'unit', 'material'].map(col => (
            <span key={col} style={{
              background: '#e2e8f0', color: '#334155',
              padding: '2px 10px', borderRadius: 20, fontSize: 12, fontFamily: 'monospace',
            }}>{col}</span>
          ))}
        </div>
        <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 8 }}>
          Optional: <code style={{ fontSize: 11 }}>supplier</code>, <code style={{ fontSize: 11 }}>notes</code>
        </p>
      </div>
    </div>
  )
}
