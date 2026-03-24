import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarInset, SidebarGroup, SidebarGroupLabel, } from '@/components/ui/sidebar';
import { Visualizer } from '@/components/visualizer';
import { GraphVisualizer } from '@/components/graph-visualizer';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import * as sortingAlgos from '@/lib/algorithms/sorting';
import * as searchingAlgos from '@/lib/algorithms/searching';
import { NodeType } from '@/lib/algorithms/types';
import { Play, Pause, StepBack, StepForward, Shuffle, RotateCcw, Moon, Sun } from 'lucide-react';
import { createGrid, addRandomWalls } from '@/lib/algorithms/graph-utils';
import { Switch } from '@/components/ui/switch';
const ALGORITHMS = {
    sorting: [
        { value: 'bubbleSort', label: 'Bubble Sort', time: 'O(n²)', space: 'O(1)' },
        { value: 'insertionSort', label: 'Insertion Sort', time: 'O(n²)', space: 'O(1)' },
        { value: 'quickSort', label: 'Quick Sort', time: 'O(n log n)', space: 'O(log n)' },
        { value: 'mergeSort', label: 'Merge Sort', time: 'O(n log n)', space: 'O(n)' },
    ],
    searching: [
        { value: 'dijkstra', label: 'Dijkstra', time: 'O(E + V log V)', space: 'O(V)' },
        { value: 'bfs', label: 'BFS', time: 'O(V + E)', space: 'O(V)' },
        { value: 'dfs', label: 'DFS', time: 'O(V + E)', space: 'O(V)' },
        { value: 'greedyBfs', label: 'Greedy Best First', time: 'O(V log V)', space: 'O(V)' },
        { value: 'aStar', label: 'A* Search', time: 'O(E + V log V)', space: 'O(V)' },
        { value: 'bidirectional', label: 'Bi-directional Search', time: 'O(V + E)', space: 'O(V)' },
    ],
};
const DEFAULT_SPEED = 50;
const MIN_SPEED = 10;
const MAX_SPEED = 1000;
const DEFAULT_ARRAY_SIZE = 20;
const GRID_ROWS = 25;
const GRID_COLS = 40;
const generateRandomArray = (size = DEFAULT_ARRAY_SIZE) => {
    return Array.from({ length: size }, () => Math.floor(Math.random() * 99) + 1);
};
export function AlgoVizContainer() {
    const [algorithmCategory, setAlgorithmCategory] = useState('sorting');
    const [algorithm, setAlgorithm] = useState('bubbleSort');
    // Sorting state
    const [array, setArray] = useState([]);
    const [history, setHistory] = useState([]);
    // Searching state
    const [grid, setGrid] = useState([]);
    const [graphHistory, setGraphHistory] = useState([]);
    const [startNode, setStartNode] = useState({ row: 12, col: 10 });
    const [finishNode, setFinishNode] = useState({ row: 12, col: 30 });
    const [isMousePressed, setIsMousePressed] = useState(false);
    const [nodePlacement, setNodePlacement] = useState('wall');
    const [nodeToMove, setNodeToMove] = useState(null);
    const [executionTime, setExecutionTime] = useState(0);
    const [theme, setTheme] = useState('dark');
    const [currentStep, setCurrentStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(DEFAULT_SPEED);
    const [customData, setCustomData] = useState('');
  const { toast } = useToast();
  /** @type {React.MutableRefObject<ReturnType<typeof setTimeout> | null>} */
  const timerRef = useRef(null);
    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
    };
    const runSortingAlgorithm = useCallback((newArray, algo) => {
        const sortFn = sortingAlgos[algo];
        if (sortFn) {
            const t0 = performance.now();
            const newHistory = sortFn([...newArray]);
            const t1 = performance.now();
            setExecutionTime(t1 - t0);
            setArray(newArray);
            setHistory(newHistory);
            setCurrentStep(0);
            setIsPlaying(false);
        }
    }, []);
    const runSearchingAlgorithm = useCallback((algo, currentGrid, start, finish) => {
        const freshGrid = currentGrid.map(row => row.map(node => ({
            ...node,
            isVisited: false,
            distance: Infinity,
            previousNode: null,
            gScore: Infinity,
            fScore: Infinity,
            hScore: Infinity,
            isVisitedFromStart: false,
            isVisitedFromEnd: false,
            previousNodeFromStart: null,
            previousNodeFromEnd: null,
        })));
        const searchFn = searchingAlgos[algo];
        if (searchFn) {
            const startNode = freshGrid[start.row][start.col];
            const finishNode = freshGrid[finish.row][finish.col];
            const t0 = performance.now();
            const newHistory = searchFn(freshGrid, startNode, finishNode);
            const t1 = performance.now();
            setExecutionTime(t1 - t0);
            setGraphHistory(newHistory);
            const finalStep = newHistory[newHistory.length - 1];
            const pathFound = finalStep.path.length > 0;
            if (newHistory.length > 1 && !pathFound) {
                toast({
                    variant: 'destructive',
                    title: 'No Path Found',
                    description: 'Could not find a path from the start to the finish node.',
                });
            }
        }
        else {
            toast({
                title: 'Algorithm not found',
                description: `The selected algorithm could not be found.`,
            });
        }
        setCurrentStep(0);
        setIsPlaying(false);
    }, [toast]);
    const visualizeSearch = () => {
        runSearchingAlgorithm(algorithm, grid, startNode, finishNode);
    };
    const resetArray = (algo) => {
        const newArray = generateRandomArray();
        runSortingAlgorithm(newArray, algo);
    };
    const resetGrid = useCallback((clearWalls, currentGrid) => {
        const newGrid = createGrid(GRID_ROWS, GRID_COLS, startNode, finishNode);
        if (!clearWalls && currentGrid && currentGrid.length > 0) {
            for (let r = 0; r < GRID_ROWS; r++) {
                for (let c = 0; c < GRID_COLS; c++) {
                    if (currentGrid[r]?.[c]?.type === NodeType.Wall) {
                        newGrid[r][c].type = NodeType.Wall;
                    }
                }
            }
        }
        setGrid(newGrid);
        setGraphHistory([{ grid: newGrid, visitedNodesInOrder: [], path: [] }]);
        setCurrentStep(0);
        setExecutionTime(0);
    }, [startNode, finishNode]);
    const handleGenerateRandomWalls = () => {
        let newGrid = createGrid(GRID_ROWS, GRID_COLS, startNode, finishNode);
        newGrid = addRandomWalls(newGrid, startNode, finishNode);
        setGrid(newGrid);
        setGraphHistory([{ grid: newGrid, visitedNodesInOrder: [], path: [] }]);
        setCurrentStep(0);
        setExecutionTime(0);
    };
    useEffect(() => {
        const newArray = generateRandomArray();
        runSortingAlgorithm(newArray, 'bubbleSort');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        const firstAlgo = ALGORITHMS[algorithmCategory][0].value;
        setAlgorithm(firstAlgo);
        setExecutionTime(0);
        if (algorithmCategory === 'sorting') {
            const newArray = generateRandomArray();
            runSortingAlgorithm(newArray, firstAlgo);
        }
        else {
            resetGrid(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [algorithmCategory]);
    const maxSteps = algorithmCategory === 'sorting' ? history.length : graphHistory.length;
    useEffect(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        if (isPlaying && currentStep < maxSteps - 1) {
            timerRef.current = setTimeout(() => {
                setCurrentStep(currentStep + 1);
            }, MAX_SPEED - speed + MIN_SPEED);
        }
        else if (isPlaying) {
            setIsPlaying(false);
        }
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [isPlaying, currentStep, speed, maxSteps]);
    const handlePlayPause = () => {
        if (currentStep >= maxSteps - 1) {
            if (isPlaying) {
                setIsPlaying(false);
            }
            else {
                setCurrentStep(0);
                setIsPlaying(true);
            }
            return;
        }
        setIsPlaying(!isPlaying);
    };
    const handleStep = (direction) => {
        setIsPlaying(false);
        if (direction === 'forward' && currentStep < maxSteps - 1) {
            setCurrentStep(currentStep + 1);
        }
        else if (direction === 'backward' && currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };
    const handleCustomData = () => {
        if (algorithmCategory !== 'sorting') {
            toast({
                variant: 'destructive',
                title: 'Not Available',
                description: 'Custom data is only available for sorting algorithms.',
            });
            return;
        }
        const newArray = customData
            .split(',')
            .map(s => parseInt(s.trim(), 10))
            .filter(n => !isNaN(n) && n > 0);
        if (newArray.length > 0 && newArray.length <= 100) {
            runSortingAlgorithm(newArray, algorithm);
            toast({ title: 'Success', description: 'Custom dataset loaded.' });
        }
        else {
            toast({
                variant: 'destructive',
                title: 'Invalid Data',
                description: 'Please enter comma-separated positive numbers (max 100).',
            });
        }
    };
    const handleAlgorithmChange = (v) => {
        const newAlgo = v;
        setAlgorithm(newAlgo);
        setExecutionTime(0);
        if (algorithmCategory === 'sorting') {
            resetArray(newAlgo);
        }
        else {
            resetGrid(false, grid);
        }
    };
    const handleMouseDown = (row, col) => {
        const node = grid[row][col];
        const newGrid = grid.slice();
        if (node.type === NodeType.Start || nodePlacement === 'start') {
            if (node.type !== NodeType.Start && node.type !== NodeType.Finish) {
                newGrid[startNode.row][startNode.col].type = NodeType.Empty;
                setStartNode({ row, col });
                newGrid[row][col].type = NodeType.Start;
                setNodeToMove('start');
            }
            else if (node.type === NodeType.Start) {
                setNodeToMove('start');
            }
        }
        else if (node.type === NodeType.Finish || nodePlacement === 'finish') {
            if (node.type !== NodeType.Start && node.type !== NodeType.Finish) {
                newGrid[finishNode.row][finishNode.col].type = NodeType.Empty;
                setFinishNode({ row, col });
                newGrid[row][col].type = NodeType.Finish;
                setNodeToMove('finish');
            }
            else if (node.type === NodeType.Finish) {
                setNodeToMove('finish');
            }
        }
        else if (nodePlacement === 'wall') {
            if (node.type !== NodeType.Start && node.type !== NodeType.Finish) {
                const newNode = { ...node, type: node.type === NodeType.Wall ? NodeType.Empty : NodeType.Wall };
                newGrid[row][col] = newNode;
            }
        }
        setGrid(newGrid);
        setIsMousePressed(true);
    };
    const handleMouseEnter = (row, col) => {
        if (!isMousePressed)
            return;
        const newGrid = grid.slice();
        if (nodeToMove) {
            const previousNodePos = nodeToMove === 'start' ? startNode : finishNode;
            if (row === previousNodePos.row && col === previousNodePos.col)
                return;
            if (newGrid[row][col].type === NodeType.Start || newGrid[row][col].type === NodeType.Finish)
                return;
            newGrid[previousNodePos.row][previousNodePos.col].type = NodeType.Empty;
            if (nodeToMove === 'start') {
                setStartNode({ row, col });
                newGrid[row][col].type = NodeType.Start;
            }
            else {
                setFinishNode({ row, col });
                newGrid[row][col].type = NodeType.Finish;
            }
        }
        else if (nodePlacement === 'wall') {
            const node = grid[row][col];
            if (node.type !== NodeType.Start && node.type !== NodeType.Finish) {
                const newNode = { ...node, type: NodeType.Wall };
                newGrid[row][col] = newNode;
            }
        }
        setGrid(newGrid);
    };
    const handleMouseUp = () => {
        setIsMousePressed(false);
        setNodeToMove(null);
        if (graphHistory.length > 1) { // if an animation has run
            runSearchingAlgorithm(algorithm, grid, startNode, finishNode);
        }
    };
    const currentDisplayArray = history[currentStep]?.array || array;
    const currentAlgorithmDetails = ALGORITHMS[algorithmCategory].find(a => a.value === algorithm);
    return (<SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold font-headline text-primary">AlgoViz</h1>
             <div className="flex items-center space-x-2">
                <Sun className={`transition-opacity ${theme === 'light' ? 'opacity-100' : 'opacity-50'}`}/>
                <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} aria-label="Toggle theme"/>
                <Moon className={`transition-opacity ${theme === 'dark' ? 'opacity-100' : 'opacity-50'}`}/>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Visualize algorithms step-by-step.</p>
        </SidebarHeader>

        <SidebarContent className="p-0">
          <SidebarGroup>
            <SidebarGroupLabel>Category</SidebarGroupLabel>
            <Select value={algorithmCategory} onValueChange={v => setAlgorithmCategory(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category"/>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sorting">Sorting</SelectItem>
                <SelectItem value="searching">Searching</SelectItem>
              </SelectContent>
            </Select>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Algorithm</SidebarGroupLabel>
            <Select value={algorithm} onValueChange={handleAlgorithmChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select an algorithm"/>
              </SelectTrigger>
              <SelectContent>
                {ALGORITHMS[algorithmCategory].map(a => (<SelectItem key={a.value} value={a.value}>
                    {a.label}
                  </SelectItem>))}
              </SelectContent>
            </Select>
          </SidebarGroup>

          <SidebarGroup>
             <SidebarGroupLabel>Controls</SidebarGroupLabel>
            {algorithmCategory === 'searching' && (<Button className="w-full" onClick={visualizeSearch}>
                    Visualize {ALGORITHMS.searching.find(a => a.value === algorithm)?.label}
                 </Button>)}
            <div className="flex items-center justify-between mt-2">
              <Button variant="ghost" size="icon" onClick={() => handleStep('backward')} disabled={currentStep === 0 || isPlaying}>
                <StepBack />
              </Button>
              <Button size="icon" onClick={handlePlayPause}>
                {isPlaying ? <Pause /> : <Play />}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleStep('forward')} disabled={currentStep >= maxSteps - 1 || isPlaying}>
                <StepForward />
              </Button>
            </div>
            <div className="mt-4 space-y-2">
              <label className="text-xs font-medium">Speed</label>
              <Slider value={[speed]} onValueChange={v => setSpeed(v[0])} min={MIN_SPEED} max={MAX_SPEED}/>
            </div>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Algorithm Details</SidebarGroupLabel>
            <div className="text-sm space-y-1">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Time Complexity:</span>
                    <span className="font-mono">{currentAlgorithmDetails?.time || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Space Complexity:</span>
                    <span className="font-mono">{currentAlgorithmDetails?.space || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Execution Time:</span>
                    <span className="font-mono">{executionTime.toFixed(2)} ms</span>
                </div>
            </div>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Data</SidebarGroupLabel>
            <div className="space-y-2">
              <Button className="w-full" variant="outline" onClick={() => (algorithmCategory === 'sorting' ? resetArray(algorithm) : resetGrid(true))}>
                <Shuffle /> {algorithmCategory === 'sorting' ? 'Randomize' : 'Reset Grid'}
              </Button>
              {algorithmCategory === 'sorting' && (<>
                  <Textarea placeholder="Enter custom data, e.g., 5,3,8,4,2" value={customData} onChange={e => setCustomData(e.target.value)} className="font-code"/>
                  <Button className="w-full" onClick={handleCustomData}>
                    Load Data
                  </Button>
                </>)}
              {algorithmCategory === 'searching' && (<>
                    <SidebarGroupLabel>Placement Mode</SidebarGroupLabel>
                    <RadioGroup defaultValue="wall" value={nodePlacement} onValueChange={(v) => setNodePlacement(v)} className="flex space-x-2">
                        <div className="flex items-center space-x-1">
                            <RadioGroupItem value="start" id="start"/>
                            <Label htmlFor="start">Start</Label>
                        </div>
                        <div className="flex items-center space-x-1">
                            <RadioGroupItem value="finish" id="finish"/>
                            <Label htmlFor="finish">Finish</Label>
                        </div>
                        <div className="flex items-center space-x-1">
                            <RadioGroupItem value="wall" id="wall"/>
                            <Label htmlFor="wall">Wall</Label>
                        </div>
                    </RadioGroup>
                    <SidebarGroupLabel>Maze Generation</SidebarGroupLabel>
                    <div className="flex flex-col space-y-2">
                      <Button variant="outline" onClick={() => resetGrid(true)}>Clear Walls</Button>
                      <Button variant="outline" onClick={handleGenerateRandomWalls}>Generate Random Maze</Button>
                    </div>
                  </>)}
            </div>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <Button variant="ghost" className="w-full" onClick={() => {
            setIsPlaying(false);
            setCurrentStep(0);
        }}>
            <RotateCcw />
            Reset Animation
          </Button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        {algorithmCategory === 'sorting' ? (<Visualizer array={currentDisplayArray} stepInfo={history[currentStep]} speed={speed}/>) : (<GraphVisualizer grid={grid} stepInfo={graphHistory[currentStep]} rows={GRID_ROWS} cols={GRID_COLS} onMouseDown={handleMouseDown} onMouseEnter={handleMouseEnter} onMouseUp={handleMouseUp}/>)}
      </SidebarInset>
    </SidebarProvider>);
}
