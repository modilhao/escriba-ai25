import React from 'react';

const ShareIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 4.186m0-4.186a2.25 2.25 0 110 4.186m0-4.186L12 15.25m-4.783-4.343L12 6.75m6.783 4.157a2.25 2.25 0 100-4.186m0 4.186a2.25 2.25 0 110-4.186m0 4.186L12 15.25m4.783-4.343L12 6.75" />
  </svg>
);

export default ShareIcon;
