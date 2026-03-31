// src/components/Table.jsx
import React from 'react'

/**
 * columns: [{ key, label, render? }]
 * props extra:
 *  - compact (reduce paddings)
 *  - zebra (filas a rayas)
 *  - stickyHeader (thead pegado arriba)
 *  - height / maxHeight: alto del contenedor con scroll interno (px o calc(...))
 */
export default function Table({
  columns = [],
  data = [],
  onEdit,
  onDelete,
  compact = false,
  zebra = false,
  stickyHeader = true,
  height = '100%',
  maxHeight, // opcional, por si preferís limitar distinto
}) {
  const hasActions = !!(onEdit || onDelete)

  const tableClass = [
    'table',
    compact ? 'table-compact' : '',
    zebra ? 'table-zebra' : '',
  ].join(' ').trim()

  const wrapperStyle = {
    height,
    maxHeight: maxHeight || height,
    overflow: 'auto',
    borderRadius: '12px',
  }

  const theadStyle = stickyHeader
    ? { position: 'sticky', top: 0, zIndex: 1, background: 'var(--paper)' }
    : {}

  return (
    <div className="table-wrapper" style={wrapperStyle}>
      <table className={tableClass} style={{ width: '100%' }}>
        <thead style={theadStyle}>
          <tr>
            {columns.map((c, idx) => {
              const key = c.key || c.field || c.label || `c${idx}`
              return <th key={`h-${key}`}>{c.label || c}</th>
            })}
            {hasActions && <th key="h-actions" className="th-actions"></th>}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length + (hasActions ? 1 : 0)}
                className="empty"
              >
                Sin datos
              </td>
            </tr>
          )}

          {data.map((row, i) => {
            const rowKey = row?.id ?? `row-${i}`
            return (
              <tr key={rowKey}>
                {columns.map((c, j) => {
                  const field = c.key || c.field || c
                  const value =
                    typeof c.render === 'function'
                      ? c.render(row)
                      : row[field] ?? ''
                  return <td key={`${rowKey}-${field}-${j}`}>{value}</td>
                })}
                {hasActions && (
                  <td className="row-actions" key={`${rowKey}-actions`}>
                    {onEdit && (
                      <button
                        className="btn btn-ghost btn-xs"
                        onClick={() => onEdit(row)}
                      >
                        Editar
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="btn danger btn-xs"
                        onClick={() => onDelete(row)}
                      >
                        Borrar
                      </button>
                    )}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
