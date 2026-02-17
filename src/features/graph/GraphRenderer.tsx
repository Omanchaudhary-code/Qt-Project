import { useEffect, useMemo } from 'react';
import ReactFlow, {
    Background,
    Controls,
    MarkerType,
    useNodesState,
    useEdgesState,
    type Node,
    type Edge
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import { useProjectStore } from '../../store/projectStore';
import { Card } from '../../components/ui/card';

const nodeWidth = 50;
const nodeHeight = 50;

/**
 * Auto-layout Graph using Dagre
 */
const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    dagreGraph.setGraph({ rankdir: 'LR' });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    const layoutedNodes = nodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        // Centering logic?
        node.position = {
            x: nodeWithPosition.x - nodeWidth / 2,
            y: nodeWithPosition.y - nodeHeight / 2,
        };
        return node;
    });

    return { nodes: layoutedNodes, edges };
};


export function GraphRenderer() {
    const { activities, nodes: projectNodes, solution } = useProjectStore();

    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    // Memoize graph elements from store state
    const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
        // 1. Map Nodes
        const flowNodes: Node[] = projectNodes.map(n => ({
            id: n.id,
            position: { x: 0, y: 0 }, // Will be set by dagre
            data: { label: n.label },
            style: {
                background: '#fff',
                border: '2px solid #cbd5e1',
                borderRadius: '50%',
                width: 50,
                height: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600
            },
            type: 'default',
        }));

        // 2. Map Edges (Activities)
        const flowEdges: Edge[] = activities.map(a => {
            // Determine highlighting
            let strokeColor = '#94a3b8'; // default slate-400
            let strokeWidth = 2;
            let animated = false;
            let label = `${a.currentTime}d ($${Math.round(a.currentCost)})`;

            if (solution) {
                // Check critical
                const isCritical = solution.criticalPaths.some(path => path.includes(a.id));
                if (isCritical) {
                    strokeColor = '#f43f5e'; // rose-500
                    strokeWidth = 3;
                }

                // Check crashed
                if (a.timesCrashed > 0) {
                    strokeColor = '#10b981'; // emerald-500
                    animated = true;
                    label += ` (-${a.timesCrashed})`;
                }

                // If critical AND crashed? Rose prioritized for path, but maybe mixed?
                if (isCritical) {
                    strokeColor = '#f43f5e';
                }
            }

            return {
                id: a.id,
                source: a.startNode,
                target: a.endNode,
                label,
                type: 'straight',
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: strokeColor,
                },
                style: {
                    stroke: strokeColor,
                    strokeWidth,
                },
                animated
            };
        });

        return getLayoutedElements(flowNodes, flowEdges);
    }, [activities, projectNodes, solution]);

    // Update Reactive Flow state when store changes
    useEffect(() => {
        setNodes(initialNodes);
        setEdges(initialEdges);
    }, [initialNodes, initialEdges, setNodes, setEdges]);

    return (
        <Card className="h-[500px] bg-slate-50 overflow-hidden border-slate-200 shadow-inner">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                fitView
                attributionPosition="bottom-right"
                defaultEdgeOptions={{ type: 'smoothstep' }} // straight or smoothstep or bezier
            >
                <Background gap={16} size={1} color="#e2e8f0" />
                <Controls />
            </ReactFlow>
        </Card>
    );
}
