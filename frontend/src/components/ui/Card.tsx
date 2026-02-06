/**
 * Card component.
 */

import React from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
  variant?: 'default' | 'gradient' | 'glass';
  hover?: boolean;
}

export function Card({
  title,
  subtitle,
  children,
  className = '',
  actions,
  variant = 'default',
  hover = true,
}: CardProps) {
  const variantStyles = {
    default: 'bg-white border border-gray-100',
    gradient: 'bg-gradient-to-br from-white to-gray-50 border border-gray-100',
    glass: 'glass border border-white/30',
  };

  return (
    <div
      className={`
        rounded-2xl shadow-card overflow-hidden
        ${variantStyles[variant]}
        ${hover ? 'card-hover' : ''}
        ${className}
      `}
    >
      {(title || subtitle || actions) && (
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50/50 to-transparent">
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                {title}
              </h3>
            )}
            {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

interface CardGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
}

export function CardGrid({ children, columns = 2 }: CardGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  return <div className={`grid gap-6 ${gridCols[columns]}`}>{children}</div>;
}
