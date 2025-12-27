import React from 'react';

export const ProductCardSkeleton = ({ className = '' }) => {
  return (
    <div className={`bg-card border border-border rounded-xl overflow-hidden ${className}`}>
      {/* Image Skeleton */}
      <div className="aspect-square skeleton" />
      
      {/* Content Skeleton */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <div className="skeleton h-4 w-3/4 rounded" />
        
        {/* Rating */}
        <div className="flex items-center space-x-2">
          <div className="skeleton h-4 w-20 rounded" />
          <div className="skeleton h-3 w-8 rounded" />
        </div>
        
        {/* Price */}
        <div className="flex items-center space-x-2">
          <div className="skeleton h-5 w-16 rounded" />
          <div className="skeleton h-4 w-12 rounded" />
        </div>
        
        {/* Category */}
        <div className="skeleton h-3 w-20 rounded" />
      </div>
    </div>
  );
};

export const ProductGridSkeleton = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={`skeleton-product-${index}`} />
      ))}
    </div>
  );
};

export const ProfileSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="skeleton w-20 h-20 rounded-full" />
        <div className="space-y-2">
          <div className="skeleton h-6 w-32 rounded" />
          <div className="skeleton h-4 w-48 rounded" />
        </div>
      </div>
      
      {/* Form Fields */}
      <div className="space-y-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={`skeleton-category-${index}`} className="space-y-2">
            <div className="skeleton h-4 w-20 rounded" />
            <div className="skeleton h-10 w-full rounded" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChartSkeleton = ({ className = '' }) => {
  return (
    <div className={`bg-card border border-border rounded-lg p-6 ${className}`}>
      <div className="space-y-4">
        <div className="skeleton h-6 w-32 rounded" />
        <div className="skeleton h-64 w-full rounded" />
      </div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, columns = 4 }) => {
  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="border-b border-border p-4">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }, (_, index) => (
            <div key={`skeleton-line-${index}`} className="skeleton h-4 rounded" />
          ))}
        </div>
      </div>
      
      {/* Rows */}
      <div className="divide-y divide-border">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }, (_, colIndex) => (
                <div key={colIndex} className="skeleton h-4 rounded" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StatCardSkeleton = () => {
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="space-y-3">
        <div className="skeleton h-4 w-20 rounded" />
        <div className="skeleton h-8 w-16 rounded" />
        <div className="skeleton h-3 w-24 rounded" />
      </div>
    </div>
  );
};

const SkeletonLoader = {
  ProductCard: ProductCardSkeleton,
  ProductGrid: ProductGridSkeleton,
  Profile: ProfileSkeleton,
  Chart: ChartSkeleton,
  Table: TableSkeleton,
  StatCard: StatCardSkeleton
};

export default SkeletonLoader;

