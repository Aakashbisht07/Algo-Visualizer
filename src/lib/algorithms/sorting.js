export const bubbleSort = (arr) => {
    const steps = [];
    const n = arr.length;
    const sortedIndices = [];
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            steps.push({ array: [...arr], compare: [j, j + 1], sortedIndices: [...sortedIndices] });
            if (arr[j] > arr[j + 1]) {
                steps.push({ array: [...arr], swap: [j, j + 1], sortedIndices: [...sortedIndices] });
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                steps.push({ array: [...arr], swap: [j, j + 1], sortedIndices: [...sortedIndices] });
            }
        }
        sortedIndices.push(n - i - 1);
    }
    sortedIndices.push(0);
    steps.push({ array: [...arr], sortedIndices: [...sortedIndices] });
    return steps;
};
export const insertionSort = (arr) => {
    const steps = [];
    const n = arr.length;
    const sortedIndices = [];
    for (let i = 1; i < n; i++) {
        let key = arr[i];
        let j = i - 1;
        steps.push({ array: [...arr], compare: [i, j], sortedIndices: [...sortedIndices] });
        while (j >= 0 && arr[j] > key) {
            steps.push({ array: [...arr], swap: [j, j + 1], sortedIndices: [...sortedIndices] });
            arr[j + 1] = arr[j];
            steps.push({ array: [...arr], swap: [j, j + 1], sortedIndices: [...sortedIndices] });
            j = j - 1;
        }
        arr[j + 1] = key;
        steps.push({ array: [...arr], sortedIndices: [...sortedIndices] });
    }
    steps.push({ array: [...arr], sortedIndices: arr.map((_, i) => i) });
    return steps;
};
export const quickSort = (arr) => {
    const steps = [];
    const sortedIndices = [];
    function partition(low, high) {
        const pivot = arr[high];
        steps.push({ array: [...arr], pivot: high, sortedIndices: [...sortedIndices] });
        let i = low - 1;
        for (let j = low; j < high; j++) {
            steps.push({ array: [...arr], compare: [j, high], pivot: high, sortedIndices: [...sortedIndices] });
            if (arr[j] < pivot) {
                i++;
                steps.push({ array: [...arr], swap: [i, j], pivot: high, sortedIndices: [...sortedIndices] });
                [arr[i], arr[j]] = [arr[j], arr[i]];
                steps.push({ array: [...arr], swap: [i, j], pivot: high, sortedIndices: [...sortedIndices] });
            }
        }
        steps.push({ array: [...arr], swap: [i + 1, high], pivot: high, sortedIndices: [...sortedIndices] });
        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        steps.push({ array: [...arr], swap: [i + 1, high], pivot: high, sortedIndices: [...sortedIndices] });
        sortedIndices.push(i + 1);
        steps.push({ array: [...arr], sortedIndices: [...sortedIndices] });
        return i + 1;
    }
    function qSort(low, high) {
        if (low < high) {
            const pi = partition(low, high);
            qSort(low, pi - 1);
            qSort(pi + 1, high);
        }
        else if (low >= 0 && low < arr.length && (low === high || low > high)) {
            if (!sortedIndices.includes(low))
                sortedIndices.push(low);
        }
    }
    qSort(0, arr.length - 1);
    steps.push({ array: [...arr], sortedIndices: [...arr.map((_, i) => i)] });
    return steps;
};
export const mergeSort = (arr) => {
    const steps = [];
    const sortedIndices = [];
    function merge(left, mid, right) {
        const n1 = mid - left + 1;
        const n2 = right - mid;
        const L = new Array(n1);
        const R = new Array(n2);
        for (let i = 0; i < n1; i++)
            L[i] = arr[left + i];
        for (let j = 0; j < n2; j++)
            R[j] = arr[mid + 1 + j];
        let i = 0, j = 0, k = left;
        while (i < n1 && j < n2) {
            steps.push({ array: [...arr], compare: [left + i, mid + 1 + j], sortedIndices: [...sortedIndices] });
            if (L[i] <= R[j]) {
                arr[k] = L[i];
                i++;
            }
            else {
                arr[k] = R[j];
                j++;
            }
            steps.push({ array: [...arr], swap: [k, k], sortedIndices: [...sortedIndices] });
            k++;
        }
        while (i < n1) {
            arr[k] = L[i];
            steps.push({ array: [...arr], swap: [k, k], sortedIndices: [...sortedIndices] });
            i++;
            k++;
        }
        while (j < n2) {
            arr[k] = R[j];
            steps.push({ array: [...arr], swap: [k, k], sortedIndices: [...sortedIndices] });
            j++;
            k++;
        }
        for (let l = left; l <= right; l++) {
            if (!sortedIndices.includes(l))
                sortedIndices.push(l);
        }
    }
    function mSort(left, right) {
        if (left >= right) {
            if (left >= 0 && left < arr.length && !sortedIndices.includes(left))
                sortedIndices.push(left);
            return;
        }
        const mid = left + Math.floor((right - left) / 2);
        mSort(left, mid);
        mSort(mid + 1, right);
        merge(left, mid, right);
        steps.push({ array: [...arr], sortedIndices: [...sortedIndices] });
    }
    mSort(0, arr.length - 1);
    steps.push({ array: [...arr], sortedIndices: arr.map((_, i) => i) });
    return steps;
};
