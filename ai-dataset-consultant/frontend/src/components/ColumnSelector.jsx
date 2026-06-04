/**
 * ColumnSelector — Target column selection dropdown with type indicators.
 */

export default function ColumnSelector({ columns, selectedColumn, onColumnSelect }) {
  if (!columns || columns.length === 0) return null;

  const getTypeIcon = (category) => {
    return category === 'numerical' ? '🔢' : '🏷️';
  };

  const getTypeBadgeClass = (category) => {
    return category === 'numerical'
      ? 'bg-accent-cyan/15 text-accent-cyan'
      : 'bg-accent-amber/15 text-accent-amber';
  };

  return (
    <div className="animate-fade-in-up" id="column-selector-container">
      <label className="block text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wider">
        Select Target Column
      </label>

      <div className="relative">
        <select
          value={selectedColumn}
          onChange={(e) => onColumnSelect(e.target.value)}
          className="w-full px-4 py-3.5 rounded-xl bg-bg-glass border border-border-subtle 
                     text-text-primary appearance-none cursor-pointer
                     focus:outline-none focus:border-accent-purple focus:ring-1 focus:ring-accent-purple/30
                     transition-all duration-300"
          id="target-column-select"
        >
          <option value="" className="bg-bg-secondary">
            — Choose a target column —
          </option>
          {columns.map((col) => (
            <option key={col.name} value={col.name} className="bg-bg-secondary">
              {getTypeIcon(col.category)} {col.name} ({col.dtype})
            </option>
          ))}
        </select>

        {/* Custom dropdown arrow */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
          <svg className="w-5 h-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Column type legend */}
      <div className="flex gap-4 mt-3">
        <span className="flex items-center gap-1.5 text-xs text-text-muted">
          <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${getTypeBadgeClass('numerical')}`}>
            🔢 Numerical
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-xs text-text-muted">
          <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${getTypeBadgeClass('categorical')}`}>
            🏷️ Categorical
          </span>
        </span>
      </div>

      {/* Selected column info */}
      {selectedColumn && (
        <div className="mt-4 p-3 rounded-xl bg-accent-purple/5 border border-accent-purple/20 animate-fade-in-up">
          <p className="text-sm text-text-secondary">
            <span className="text-accent-purple font-semibold">Target:</span>{' '}
            <span className="text-text-primary">{selectedColumn}</span>
            {columns.find((c) => c.name === selectedColumn) && (
              <span className="ml-2 text-text-muted">
                ({columns.find((c) => c.name === selectedColumn).dtype})
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
