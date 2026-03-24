import { NodeType } from './types';
export const createGrid = (rows, cols, startNodePos, finishNodePos) => {
    const grid = [];
    for (let row = 0; row < rows; row++) {
        const currentRow = [];
        for (let col = 0; col < cols; col++) {
            currentRow.push(createNode(col, row, startNodePos, finishNodePos));
        }
        grid.push(currentRow);
    }
    return grid;
};
const createNode = (col, row, startNodePos, finishNodePos) => {
    let type = NodeType.Empty;
    if (row === startNodePos.row && col === startNodePos.col) {
        type = NodeType.Start;
    }
    else if (row === finishNodePos.row && col === finishNodePos.col) {
        type = NodeType.Finish;
    }
    return {
        col,
        row,
        type,
        distance: Infinity,
        isVisited: false,
        previousNode: null,
        gScore: Infinity,
        fScore: Infinity,
        hScore: Infinity,
    };
};
export function getAllNodes(grid) {
    const nodes = [];
    for (const row of grid) {
        for (const node of row) {
            nodes.push(node);
        }
    }
    return nodes;
}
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
// Basic BFS to check for a path
function hasPath(grid, startNode, finishNode) {
    const freshGrid = JSON.parse(JSON.stringify(grid));
    const start = freshGrid[startNode.row][startNode.col];
    const finish = freshGrid[finishNode.row][finishNode.col];
    const queue = [start];
    const visited = new Set([`${start.row}-${start.col}`]);
    start.isVisited = true;
    while (queue.length > 0) {
        const currentNode = queue.shift();
        if (currentNode.row === finish.row && currentNode.col === finish.col) {
            return true;
        }
        const neighbors = getUnvisitedNeighbors(currentNode, freshGrid);
        for (const neighbor of neighbors) {
            if (neighbor.type !== NodeType.Wall && !visited.has(`${neighbor.row}-${neighbor.col}`)) {
                visited.add(`${neighbor.row}-${neighbor.col}`);
                neighbor.isVisited = true;
                neighbor.previousNode = currentNode;
                queue.push(neighbor);
            }
        }
    }
    return false;
}
// Function to find a path and remove walls if none exists
function ensurePath(grid, startNode, finishNode) {
    const pathGrid = JSON.parse(JSON.stringify(grid));
    const start = pathGrid[startNode.row][startNode.col];
    const finish = pathGrid[finishNode.row][finishNode.col];
    const queue = [start];
    const visited = new Set([`${start.row}-${start.col}`]);
    start.isVisited = true;
    let pathFound = false;
    let endNode = null;
    while (queue.length > 0) {
        const currentNode = queue.shift();
        if (currentNode.row === finish.row && currentNode.col === finish.col) {
            pathFound = true;
            endNode = currentNode;
            break;
        }
        const neighbors = getUnvisitedNeighbors(currentNode, pathGrid);
        for (const neighbor of neighbors) {
            if (neighbor.type !== NodeType.Wall && !visited.has(`${neighbor.row}-${neighbor.col}`)) {
                visited.add(`${neighbor.row}-${neighbor.col}`);
                neighbor.isVisited = true;
                neighbor.previousNode = currentNode;
                queue.push(neighbor);
            }
        }
    }
    // If no path, find the path as if there were no walls and clear them.
    if (!pathFound) {
        // Reset grid state for a fresh search without walls
        const freshGrid = JSON.parse(JSON.stringify(grid));
        for (const row of freshGrid) {
            for (const node of row) {
                node.isVisited = false;
                node.previousNode = null;
            }
        }
        const pathQueue = [freshGrid[startNode.row][startNode.col]];
        const pathVisited = new Set([`${startNode.row}-${startNode.col}`]);
        freshGrid[startNode.row][startNode.col].isVisited = true;
        let pathEndNode = null;
        while (pathQueue.length > 0) {
            const currentNode = pathQueue.shift();
            if (currentNode.row === finishNode.row && currentNode.col === finishNode.col) {
                pathEndNode = currentNode;
                break;
            }
            const neighbors = getUnvisitedNeighbors(currentNode, freshGrid);
            for (const neighbor of neighbors) {
                if (!pathVisited.has(`${neighbor.row}-${neighbor.col}`)) {
                    pathVisited.add(`${neighbor.row}-${neighbor.col}`);
                    neighbor.isVisited = true;
                    neighbor.previousNode = currentNode;
                    pathQueue.push(neighbor);
                }
            }
        }
        let currentNode = pathEndNode;
        while (currentNode !== null) {
            if (grid[currentNode.row][currentNode.col].type === NodeType.Wall) {
                grid[currentNode.row][currentNode.col].type = NodeType.Empty;
            }
            currentNode = currentNode.previousNode;
        }
    }
}
export function addRandomWalls(grid, startNode, finishNode) {
    const newGrid = JSON.parse(JSON.stringify(grid));
    for (let row = 0; row < newGrid.length; row++) {
        for (let col = 0; col < newGrid[0].length; col++) {
            const node = newGrid[row][col];
            if (node.type === NodeType.Start || node.type === NodeType.Finish)
                continue;
            if (Math.random() < 0.3) { // 30% chance to be a wall
                newGrid[row][col].type = NodeType.Wall;
            }
        }
    }
    ensurePath(newGrid, startNode, finishNode);
    return newGrid;
}
