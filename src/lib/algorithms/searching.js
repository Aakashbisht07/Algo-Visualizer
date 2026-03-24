import { getAllNodes } from './graph-utils';
import { NodeType } from './types';
function getUnvisitedNeighbors(node, grid) {
    const neighbors = [];
    const { col, row } = node;
    if (row > 0)
        neighbors.push(grid[row - 1][col]);
    if (row < grid.length - 1)
        neighbors.push(grid[row + 1][col]);
    if (col > 0)
        neighbors.push(grid[row][col - 1]);
    if (col < grid[0].length - 1)
        neighbors.push(grid[row][col + 1]);
    return neighbors.filter(neighbor => !neighbor.isVisited);
}
function getNodesInShortestPathOrder(finishNode) {
    const nodesInShortestPathOrder = [];
    let currentNode = finishNode;
    while (currentNode !== null) {
        nodesInShortestPathOrder.unshift(currentNode);
        currentNode = currentNode.previousNode;
    }
    return nodesInShortestPathOrder;
}
// --- Algorithms ---
// Dijkstra's
export const dijkstra = (grid, startNode, finishNode) => {
    const steps = [];
    const visitedNodesInOrder = [];
    startNode.distance = 0;
    const unvisitedNodes = getAllNodes(grid);
    while (!!unvisitedNodes.length) {
        unvisitedNodes.sort((nodeA, nodeB) => nodeA.distance - nodeB.distance);
        const closestNode = unvisitedNodes.shift();
        if (!closestNode || closestNode.type === NodeType.Wall)
            continue;
        if (closestNode.distance === Infinity) {
            steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
            return steps;
        }
        closestNode.isVisited = true;
        visitedNodesInOrder.push(closestNode);
        steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
        if (closestNode === finishNode) {
            const path = getNodesInShortestPathOrder(finishNode);
            steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path });
            return steps;
        }
        ;
        const unvisitedNeighbors = getUnvisitedNeighbors(closestNode, grid);
        for (const neighbor of unvisitedNeighbors) {
            neighbor.distance = closestNode.distance + 1;
            neighbor.previousNode = closestNode;
        }
    }
    return steps;
};
// Breadth-First Search
export const bfs = (grid, startNode, finishNode) => {
    const steps = [];
    const visitedNodesInOrder = [];
    const queue = [startNode];
    startNode.isVisited = true;
    while (queue.length > 0) {
        const currentNode = queue.shift();
        visitedNodesInOrder.push(currentNode);
        steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
        if (currentNode === finishNode) {
            const path = getNodesInShortestPathOrder(finishNode);
            steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path });
            return steps;
        }
        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        for (const neighbor of neighbors) {
            if (neighbor.type !== NodeType.Wall && !neighbor.isVisited) {
                neighbor.isVisited = true;
                neighbor.previousNode = currentNode;
                queue.push(neighbor);
            }
        }
    }
    steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
    return steps;
};
// Depth-First Search
export const dfs = (grid, startNode, finishNode) => {
    const steps = [];
    const visitedNodesInOrder = [];
    const stack = [startNode];
    while (stack.length > 0) {
        const currentNode = stack.pop();
        if (currentNode.type === NodeType.Wall || currentNode.isVisited)
            continue;
        currentNode.isVisited = true;
        visitedNodesInOrder.push(currentNode);
        steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
        if (currentNode === finishNode) {
            const path = getNodesInShortestPathOrder(finishNode);
            steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path });
            return steps;
        }
        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        for (const neighbor of neighbors.reverse()) { // To explore in a more standard top-right-bottom-left order
            neighbor.previousNode = currentNode;
            stack.push(neighbor);
        }
    }
    steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
    return steps;
};
// A* Search
const manhattanDistance = (nodeA, nodeB) => {
    return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
};
export const aStar = (grid, startNode, finishNode) => {
    const steps = [];
    const visitedNodesInOrder = [];
    const openSet = [startNode];
    startNode.gScore = 0;
    startNode.hScore = manhattanDistance(startNode, finishNode);
    startNode.fScore = startNode.hScore;
    while (openSet.length > 0) {
        openSet.sort((a, b) => a.fScore - b.fScore);
        const currentNode = openSet.shift();
        if (currentNode === finishNode) {
            const path = getNodesInShortestPathOrder(finishNode);
            steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path });
            return steps;
        }
        if (currentNode.isVisited || currentNode.type === NodeType.Wall)
            continue;
        currentNode.isVisited = true;
        visitedNodesInOrder.push(currentNode);
        steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        for (const neighbor of neighbors) {
            const tentativeGScore = currentNode.gScore + 1; // Assuming weight of 1
            if (tentativeGScore < neighbor.gScore) {
                neighbor.previousNode = currentNode;
                neighbor.gScore = tentativeGScore;
                neighbor.hScore = manhattanDistance(neighbor, finishNode);
                neighbor.fScore = neighbor.gScore + neighbor.hScore;
                if (!openSet.includes(neighbor)) {
                    openSet.push(neighbor);
                }
            }
        }
    }
    steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
    return steps;
};
// Greedy Best-First Search
export const greedyBfs = (grid, startNode, finishNode) => {
    const steps = [];
    const visitedNodesInOrder = [];
    const openSet = [startNode];
    startNode.hScore = manhattanDistance(startNode, finishNode);
    while (openSet.length > 0) {
        openSet.sort((a, b) => a.hScore - b.hScore);
        const currentNode = openSet.shift();
        if (currentNode.isVisited || currentNode.type === NodeType.Wall)
            continue;
        currentNode.isVisited = true;
        visitedNodesInOrder.push(currentNode);
        steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
        if (currentNode === finishNode) {
            const path = getNodesInShortestPathOrder(finishNode);
            steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path });
            return steps;
        }
        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        for (const neighbor of neighbors) {
            if (!neighbor.isVisited) {
                neighbor.previousNode = currentNode;
                neighbor.hScore = manhattanDistance(neighbor, finishNode);
                if (!openSet.includes(neighbor)) {
                    openSet.push(neighbor);
                }
            }
        }
    }
    steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
    return steps;
};
// Bi-directional Search
export const bidirectional = (grid, startNode, finishNode) => {
    const steps = [];
    const visitedNodesInOrder = [];
    const queueStart = [startNode];
    const queueEnd = [finishNode];
    startNode.isVisitedFromStart = true;
    finishNode.isVisitedFromEnd = true;
    let meetingNode = null;
    while (queueStart.length > 0 && queueEnd.length > 0) {
        // Expand from start
        const currentNodeStart = queueStart.shift();
        visitedNodesInOrder.push(currentNodeStart);
        if (currentNodeStart.isVisitedFromEnd) {
            meetingNode = currentNodeStart;
            break;
        }
        const neighborsStart = getUnvisitedNeighbors(currentNodeStart, grid);
        for (const neighbor of neighborsStart) {
            if (neighbor.type !== NodeType.Wall && !neighbor.isVisitedFromStart) {
                neighbor.isVisitedFromStart = true;
                neighbor.previousNodeFromStart = currentNodeStart;
                queueStart.push(neighbor);
            }
        }
        // Expand from end
        const currentNodeEnd = queueEnd.shift();
        visitedNodesInOrder.push(currentNodeEnd);
        if (currentNodeEnd.isVisitedFromStart) {
            meetingNode = currentNodeEnd;
            break;
        }
        const neighborsEnd = getUnvisitedNeighbors(currentNodeEnd, grid);
        for (const neighbor of neighborsEnd) {
            if (neighbor.type !== NodeType.Wall && !neighbor.isVisitedFromEnd) {
                neighbor.isVisitedFromEnd = true;
                neighbor.previousNodeFromEnd = currentNodeEnd;
                queueEnd.push(neighbor);
            }
        }
        steps.push({ grid: JSON.parse(JSON.stringify(grid)), visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
    }
    if (meetingNode) {
        let path = [];
        let currentNode = meetingNode;
        while (currentNode) {
            path.unshift(currentNode);
            currentNode = currentNode.previousNodeFromStart;
        }
        // The meeting node is part of the start path, so we skip it
        currentNode = meetingNode.previousNodeFromEnd;
        while (currentNode) {
            path.push(currentNode);
            currentNode = currentNode.previousNodeFromEnd;
        }
        steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path });
    }
    else {
        // No path found
        steps.push({ grid, visitedNodesInOrder: [...visitedNodesInOrder], path: [] });
    }
    return steps;
};
