import React from 'react';

interface SkeletonProps {
  shape?: 'rect' | 'circle';
  width?: string | number;
  height?: string | number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function Skeleton({
  shape = 'rect',
  width,
  height,
  size = 'md',
  className = '',
}: SkeletonProps): React.ReactElement {
  const baseSize = {
    sm: 'h-4',
    md: 'h-6',
    lg: 'h-10',
  };

  const sizeClass = height ? '' : baseSize[size];
  const widthStyle = width ? { width: typeof width === 'number' ? `${width}px` : width } : undefined;
  const heightStyle = height ? { height: typeof height === 'number' ? `${height}px` : height } : undefined;

  return (
    <div
      className={`animate-pulse bg-x-tertiary-bg ${
        shape === 'circle' ? 'rounded-full' : 'rounded'
      } ${sizeClass} ${className}`}
      style={{ ...widthStyle, ...heightStyle }}
    />
  );
}
