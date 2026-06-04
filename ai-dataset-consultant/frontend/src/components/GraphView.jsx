/**
 * GraphView — React Flow canvas showing the 5-node LangGraph pipeline.
 * Each node is a custom NodeCard displaying status and output summary.
 */

import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import NodeCard from './NodeCard';

// ── Node types registry ────────────────────────────────────────
const nodeTypes = { pipelineNode: NodeCard };

// ── Pipeline node definitions ──────────────────────────────────
const PIPELINE_NODES = [
  { id: 'profiler',     label: 'Dataset Profiler',       nodeType: 'profiler', stateKey: 'dataset_summary' },
  { id: 'quality',      label: 'Quality Checker',        nodeType: 'quality',  stateKey: 'quality_report' },
  { id: 'model',        label: 'Model Recommendation',   nodeType: 'model',    stateKey: 'model_recommendations' },
  { id: 'feature',      label: 'Feature Engineering',    nodeType: 'feature',  stateKey: 'feature_suggestions' },
  { id: 'report',       label: 'Final Report',           nodeType: 'report',   stateKey: 'final_report' },
];

const NODE_SPACING_Y = 140;
const NODE_X = 0;

/**
 * Determine the status of each pipeline node based on analysis state.
 */
function getNodeStatuses(analysisResult, isRunning, currentStep) {
  if (!isRunning && !analysisResult) {
    return PIPELINE_NODES.map(() => 'pending');
  }

  if (isRunning) {
    return PIPELINE_NODES.map((_, i) => {
      if (i < currentStep) return 'complete';
      if (i === currentStep) return 'running';
      return 'pending';
    });
  }

  // Analysis complete
  if (analysisResult) {
    return PIPELINE_NODES.map(() => 'complete');
  }

  return PIPELINE_NODES.map(() => 'pending');
}

/**
 * Get a brief summary for each node from the analysis result.
 */
function getNodeSummaries(analysisResult) {
  if (!analysisResult) return PIPELINE_NODES.map(() => '');

  return PIPELINE_NODES.map((node) => {
    const data = analysisResult[node.stateKey];
    if (!data) return '';

    switch (node.id) {
      case 'profiler':
        return `${data.rows?.toLocaleString()} rows · ${data.columns} columns · ${data.numerical_columns?.length} numerical · ${data.categorical_columns?.length} categorical`;
      case 'quality':
        return `Quality score: ${data.quality_score}/100 · ${data.duplicate_rows?.count} duplicates · ${data.missing_values?.total_missing_cells} missing cells`;
      case 'model':
        return data.length > 120 ? data.substring(0, 120) + '...' : data;
      case 'feature':
        return data.length > 120 ? data.substring(0, 120) + '...' : data;
      case 'report':
        return 'Full analysis report generated';
      default:
        return '';
    }
  });
}

export default function GraphView({ analysisResult, isRunning, currentStep = 0, error }) {
  const statuses = getNodeStatuses(analysisResult, isRunning, currentStep);
  const summaries = getNodeSummaries(analysisResult);

  // Build React Flow nodes
  const initialNodes = useMemo(
    () =>
      PIPELINE_NODES.map((node, i) => ({
        id: node.id,
        type: 'pipelineNode',
        position: { x: NODE_X, y: i * NODE_SPACING_Y },
        data: {
          label: node.label,
          status: error && i === currentStep ? 'error' : statuses[i],
          summary: summaries[i],
          nodeType: node.nodeType,
          isFirst: i === 0,
          isLast: i === PIPELINE_NODES.length - 1,
        },
        draggable: false,
      })),
    [statuses, summaries, error, currentStep]
  );

  // Build React Flow edges
  const initialEdges = useMemo(
    () =>
      PIPELINE_NODES.slice(0, -1).map((node, i) => ({
        id: `${node.id}-${PIPELINE_NODES[i + 1].id}`,
        source: node.id,
        target: PIPELINE_NODES[i + 1].id,
        animated: isRunning && i === currentStep,
        style: {
          stroke: statuses[i] === 'complete' && statuses[i + 1] !== 'pending'
            ? '#10b981'
            : '#8b5cf6',
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: statuses[i] === 'complete' && statuses[i + 1] !== 'pending'
            ? '#10b981'
            : '#8b5cf6',
          width: 20,
          height: 20,
        },
      })),
    [statuses, isRunning, currentStep]
  );

  const [nodes] = useNodesState(initialNodes);
  const [edges] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-[750px] rounded-2xl overflow-hidden border border-border-subtle bg-bg-card" id="pipeline-graph">
      <ReactFlow
        nodes={initialNodes}
        edges={initialEdges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.4 }}
        panOnDrag={false}
        zoomOnScroll={false}
        zoomOnDoubleClick={false}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        attributionPosition="bottom-left"
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgba(139, 92, 246, 0.05)" gap={24} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
