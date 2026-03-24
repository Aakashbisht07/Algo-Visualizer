'use client';
import PropTypes from 'prop-types';
import React from 'react';
export function Visualizer({ array, stepInfo, speed }) {
    const maxValue = React.useMemo(() => Math.max(...array, 1), [array]);
    const barWidthPercent = 100 / array.length;
    const getBarColor = (index) => {
        if (stepInfo?.sortedIndices?.includes(index)) {
            return 'bg-chart-2'; // Green for sorted
        }
        if (stepInfo?.pivot === index) {
            return 'bg-accent'; // Purple for pivot
        }
        if (stepInfo?.swap?.includes(index)) {
            return 'bg-destructive'; // Red for swap
        }
        if (stepInfo?.compare?.includes(index)) {
            return 'bg-primary'; // Blue for compare
        }
        return 'bg-secondary'; // Default color
    };
    return (<div className="flex h-full w-full items-end justify-center gap-[1px] bg-background p-4 md:p-8">
      {array.map((value, index) => (<div key={index} style={{
                height: `${Math.max((value / maxValue) * 95, 5)}%`,
                width: `${barWidthPercent}%`,
                transition: `background-color ${speed / 2}ms ease-in-out`,
            }} className={`flex items-start justify-center rounded-t-sm pt-1 text-background ${getBarColor(index)}`} title={`${value}`}>
          {barWidthPercent > 4 && (<span className="text-xs font-bold">{value}</span>)}
        </div>))}
    </div>);
}

Visualizer.propTypes = {
    array: PropTypes.arrayOf(PropTypes.number).isRequired,
    stepInfo: PropTypes.shape({
        array: PropTypes.arrayOf(PropTypes.number),
        compare: PropTypes.array,
        swap: PropTypes.array,
        sortedIndices: PropTypes.arrayOf(PropTypes.number),
        pivot: PropTypes.number,
    }),
    speed: PropTypes.number.isRequired,
};
