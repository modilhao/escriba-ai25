
import React from 'react';

const SparkleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-7.19c0-.868.372-1.662.984-2.226z"
      clipRule="evenodd"
    />
    <path d="M6.023 16.5a.75.75 0 01.75-.75h7.19a.75.75 0 01.75.75v7.19a.75.75 0 01-1.5 0v-4.94l-4.94 4.94a.75.75 0 01-1.06-1.06l4.94-4.94H6.773a.75.75 0 01-.75-.75z" />
  </svg>
);

export default SparkleIcon;
