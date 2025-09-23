'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ExpandableTextProps {
  text: string;
  maxLength?: number;
  className?: string;
}

export default function ExpandableText({
  text,
  maxLength = 200,
  className = '',
}: ExpandableTextProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const shouldTruncate = text.length > maxLength;
  const displayText =
    (isExpanded ?? !shouldTruncate) ? text : text.slice(0, maxLength) + '...';

  if (!shouldTruncate) {
    return <p className={className}>{text}</p>;
  }

  return (
    <div className={className}>
      <p className='mb-2'>{displayText}</p>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className='inline-flex items-center space-x-1 text-primary-600 hover:text-primary-700 font-medium transition-colors'
      >
        <span>{isExpanded ? 'Read less' : 'Read more'}</span>
        {isExpanded ? (
          <ChevronUp className='w-4 h-4' />
        ) : (
          <ChevronDown className='w-4 h-4' />
        )}
      </button>
    </div>
  );
}
