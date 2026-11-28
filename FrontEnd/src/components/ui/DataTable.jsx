import Card from './Card.jsx';
import EmptyState from './EmptyState.jsx';

export default function DataTable({ columns, rows, emptyMessage }) {
  if (!rows.length) return <Card><EmptyState title={emptyMessage || 'Aucun élément'} /></Card>;
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-surface-container-low text-xs uppercase tracking-wide text-on-surface-variant">
            <tr>{columns.map((column) => <th key={column.key} className="px-5 py-4 font-semibold">{column.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/40">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-surface/70">
                {columns.map((column) => <td key={column.key} className="px-5 py-4 text-on-surface">{column.render ? column.render(row) : row[column.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
