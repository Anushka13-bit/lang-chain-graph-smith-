/**
 * NodeCard — Custom React Flow node component for the pipeline visualization.
 * Shows node name, icon, status, and an output summary preview.
 */

import { Handle, Position } from '@xyflow/react';

const STATUS_CONFIG = {
  pending: {
    badge: 'status-pending',
    icon: '⏳',
    label: 'Pending',
  },
  running: {
    badge: 'status-running',
    icon: '🔄',
    label: 'Running',
  },
  complete: {
    badge: 'status-complete',
    icon: '✅',
    label: 'Complete',
  },
  error: {
    badge: 'status-error',
    icon: '❌',
    label: 'Error',
  },
};

const NODE_ICONS = {
  profiler: (
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  quality: (
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  model: (
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  feature: (
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  report: (
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
};

export default function NodeCard({ data }) {
  const { label, status = 'pending', summary, nodeType, isFirst, isLast } = data;
  const statusConfig = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const icon = NODE_ICONS[nodeType] || NODE_ICONS.profiler;

  return (
    <div
      className={`
        relative w-[280px] glass-card p-5
        ${status === 'running' ? 'border-accent-purple/50 shadow-lg shadow-accent-purple/10' : ''}
        ${status === 'complete' ? 'border-accent-emerald/30' : ''}
        ${status === 'error' ? 'border-accent-rose/30' : ''}
      `}
    >
      {/* Input handle */}
      {!isFirst && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-3 !h-3 !bg-accent-purple !border-2 !border-bg-secondary"
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`
            p-2 rounded-lg
            ${status === 'complete' ? 'bg-accent-emerald/10 text-accent-emerald' : ''}
            ${status === 'running' ? 'bg-accent-purple/10 text-accent-purple' : ''}
            ${status === 'error' ? 'bg-accent-rose/10 text-accent-rose' : ''}
            ${status === 'pending' ? 'bg-white/5 text-text-muted' : ''}
          `}>
            {icon}
          </div>
          <h3 className="font-semibold text-sm text-text-primary leading-tight">{label}</h3>
        </div>
        <span className={`status-badge ${statusConfig.badge}`}>
          {statusConfig.icon} {statusConfig.label}
        </span>
      </div>

      {/* Summary preview */}
      {summary && (
        <div className="mt-2 pt-3 border-t border-border-subtle">
          <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
            {summary}
          </p>
        </div>
      )}

      {/* Running shimmer */}
      {status === 'running' && (
        <div className="absolute inset-0 rounded-2xl animate-shimmer pointer-events-none" />
      )}

      {/* Output handle */}
      {!isLast && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!w-3 !h-3 !bg-accent-cyan !border-2 !border-bg-secondary"
        />
      )}
    </div>
  );
}
