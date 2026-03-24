'use client';
import PropTypes from 'prop-types';
import React from 'react';
import { NodeType } from '@/lib/algorithms/types';
const getNodeClassName = (node) => {
    if (node.isVisitedFromStart && node.isVisitedFromEnd)
        return 'bg-purple-600 dark:bg-purple-500';
    if (node.isVisitedFromStart)
        return 'bg-cyan-500 dark:bg-cyan-400';
    if (node.isVisitedFromEnd)
        return 'bg-sky-500 dark:bg-blue-400';
    switch (node.type) {
        case NodeType.Start:
            return 'bg-green-500 rounded-sm';
        case NodeType.Finish:
            return 'bg-red-500 rounded-sm';
        case NodeType.Wall:
            return 'bg-gray-800 scale-100';
        case NodeType.Visited:
            return 'bg-sky-600 dark:bg-blue-400 animate-pulse';
        case NodeType.Path:
            return 'bg-yellow-500 dark:bg-yellow-400';
        default:
            return 'bg-secondary';
    }
};
const getAnimatedNodeClassName = (node, stepInfo) => {
    let className = '';
    const isPathNode = stepInfo?.path?.some(p => p.row === node.row && p.col === node.col);
    if (isPathNode) {
        className = 'bg-yellow-500 dark:bg-yellow-400 animate-pulse';
    }
    else {
        const visitedIndex = stepInfo?.visitedNodesInOrder?.findIndex(v => v.row === node.row && v.col === node.col);
        if (typeof visitedIndex === 'number' && visitedIndex !== -1 && stepInfo?.visitedNodesInOrder) {
            const visitedNode = stepInfo.visitedNodesInOrder[visitedIndex];
            if (visitedNode.isVisitedFromStart && visitedNode.isVisitedFromEnd) {
                className = 'bg-purple-600 dark:bg-purple-500 animate-pulse';
            }
            else if (visitedNode.isVisitedFromStart) {
                className = 'bg-cyan-500 dark:bg-cyan-400 animate-pulse';
            }
            else if (visitedNode.isVisitedFromEnd) {
                className = 'bg-sky-500 dark:bg-blue-400 animate-pulse';
            }
            else {
                className = 'bg-sky-600 dark:bg-blue-400 animate-pulse';
            }
        }
    }
    return className;
};
export function GraphVisualizer({ grid, stepInfo, speed, rows, cols, onMouseDown, onMouseEnter, onMouseUp }) {
    if (!grid || grid.length === 0) {
        return (<div className="flex h-full w-full items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading Grid...</p>
      </div>);
    }
    return (<div className="flex flex-col h-full w-full items-center justify-center bg-background p-4" onMouseUp={onMouseUp}>
      <div className="grid border border-foreground/20 dark:border-border" style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            width: '100%',
            height: '100%',
        }}>
        {grid.map((row, rowIndex) => row.map((node, nodeIndex) => {
            const { row, col, type } = node;
            const animatedClassName = stepInfo ? getAnimatedNodeClassName(node, stepInfo) : '';
            return (<div key={`${rowIndex}-${nodeIndex}`} id={`node-${row}-${col}`} className={`w-full h-full border-t border-l border-foreground/10 dark:border-border/20 ${animatedClassName || getNodeClassName(node)}`} style={{ transition: `background-color 0.3s ease` }} onMouseDown={() => onMouseDown(row, col)} onMouseEnter={() => onMouseEnter(row, col)}></div>);
        }))}
      </div>
    </div>);
}

GraphVisualizer.propTypes = {
    grid: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.object)).isRequired,
    stepInfo: PropTypes.shape({
        grid: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.object)),
        visitedNodesInOrder: PropTypes.arrayOf(PropTypes.object),
        path: PropTypes.arrayOf(PropTypes.object),
    }),
    speed: PropTypes.number.isRequired,
    rows: PropTypes.number.isRequired,
    cols: PropTypes.number.isRequired,
    onMouseDown: PropTypes.func.isRequired,
    onMouseEnter: PropTypes.func.isRequired,
    onMouseUp: PropTypes.func.isRequired,
};
