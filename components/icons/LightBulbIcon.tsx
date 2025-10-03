import React from 'react';

const LightBulbIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24" 
        strokeWidth={1.5} 
        stroke="currentColor" 
        className={className}>
        <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.311a7.5 7.5 0 01-7.5 0c1.433-2.344 2.344-4.2 2.344-6.185V9.75a4.5 4.5 0 014.5-4.5 4.5 4.5 0 014.5 4.5v2.815c0 1.985.911 3.841 2.344 6.185z"
        />
    </svg>
);

export default LightBulbIcon;
