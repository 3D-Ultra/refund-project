import React from 'react';

type Props = {
  step: number;
  totalSteps: number;
  done: boolean;
};

export function Header({step, totalSteps, done}: Props) {
  return (
    <header className="topbar">
      <img
        className="brand-logo"
        src="./logo.svg"
        alt="Chai Corner Café — Refund Desk"
        width={460}
        height={200}
      />
      <div className="topbar-meta">
        <p className="tagline">Interactive customer refund SOP check</p>
        <div className={`status-pill${done ? ' status-pill--done' : ''}`} role="status">
          {done ? 'Decision ready' : `Step ${step} / ${totalSteps}`}
        </div>
      </div>
    </header>
  );
}
