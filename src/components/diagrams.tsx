'use client';

import React from 'react';
import type { DiagramSpec } from '@/lib/types';

export function Diagram({ spec }: { spec: DiagramSpec }) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink-700 bg-ink-900/80 p-4">
      <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brass-400">
        <span className="h-1.5 w-1.5 rounded-full bg-brass-400" /> Figure
      </div>
      <div className="w-full overflow-x-auto">{renderSvg(spec.kind)}</div>
      <p className="reader-subtle mt-3 text-xs">{spec.caption.en}</p>
    </div>
  );
}

function renderSvg(kind: DiagramSpec['kind']) {
  switch (kind) {
    case 'wave':
      return (
        <svg viewBox="0 0 600 150" className="h-36 w-full" role="img" aria-label="Sine wave diagram">
          <line x1="20" y1="75" x2="580" y2="75" stroke="#343C50" strokeDasharray="4 4" />
          <path d="M20 75 C 70 15, 130 15, 180 75 S 290 135, 340 75 S 450 15, 500 75 S 550 135, 580 75"
            fill="none" stroke="#E8B85C" strokeWidth="3" />
          <line x1="180" y1="20" x2="180" y2="130" stroke="#4FE0C0" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="340" y1="20" x2="340" y2="130" stroke="#4FE0C0" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="20" y1="30" x2="20" y2="120" stroke="#8CF2DA" strokeWidth="2" />
          <text x="30" y="42" fill="#8CF2DA" fontSize="11">Amplitude</text>
          <text x="245" y="122" fill="#4FE0C0" fontSize="11">Period T</text>
          <text x="520" y="68" fill="#98A2B3" fontSize="11">time →</text>
        </svg>
      );
    case 'spectrum':
      return (
        <svg viewBox="0 0 600 150" className="h-36 w-full" role="img" aria-label="Harmonic spectrum diagram">
          <line x1="30" y1="130" x2="580" y2="130" stroke="#343C50" />
          {[70, 130, 190, 250, 310, 370, 430, 490, 550].map((x, i) => (
            <rect key={x} x={x} y={130 - (100 / (i + 1))} width="26" height={100 / (i + 1)} rx="3" fill={i === 0 ? '#E8B85C' : '#4FE0C0'} fillOpacity={i === 0 ? 0.95 : 0.75} />
          ))}
          <text x="32" y="146" fill="#98A2B3" fontSize="10">f₀</text>
          <text x="120" y="146" fill="#98A2B3" fontSize="10">2f₀</text>
          <text x="180" y="146" fill="#98A2B3" fontSize="10">3f₀</text>
          <text x="500" y="20" fill="#E8B85C" fontSize="11">dB</text>
        </svg>
      );
    case 'signal-chain':
      return (
        <svg viewBox="0 0 600 120" className="h-28 w-full" role="img" aria-label="Signal chain diagram">
          {['SOURCE', 'EQ', 'COMP', 'LIMITER', 'OUTPUT'].map((label, i) => (
            <g key={label}>
              <rect x={15 + i * 118} y="35" width="92" height="46" rx="10" fill="#151923" stroke={i === 0 || i === 4 ? '#4FE0C0' : '#E8B85C'} strokeOpacity="0.6" />
              <text x={61 + i * 118} y="63" textAnchor="middle" fill="#E7EBF2" fontSize="11" fontWeight="bold">{label}</text>
              {i < 4 && <path d={`M${107 + i * 118} 58 h24 l-6 -5 m6 5 l-6 5`} stroke="#98A2B3" fill="none" />}
            </g>
          ))}
        </svg>
      );
    case 'adsr':
      return (
        <svg viewBox="0 0 600 150" className="h-36 w-full" role="img" aria-label="ADSR or compressor curve diagram">
          <line x1="25" y1="130" x2="575" y2="130" stroke="#343C50" />
          <line x1="25" y1="20" x2="25" y2="130" stroke="#343C50" />
          <path d="M25 130 L90 30 L170 75 L420 75 L540 130" fill="none" stroke="#E8B85C" strokeWidth="3" />
          {[['A', 55], ['D', 130], ['S', 295], ['R', 480]].map(([lbl, x]) => (
            <text key={String(lbl)} x={Number(x)} y="145" fill="#4FE0C0" fontSize="11" fontWeight="bold">{lbl}</text>
          ))}
          <path d="M25 130 L200 130 L350 80 L575 30" fill="none" stroke="#4FE0C0" strokeWidth="2" strokeDasharray="5 4" />
          <text x="390" y="115" fill="#8CF2DA" fontSize="10">soft knee</text>
        </svg>
      );
    case 'piano':
      return (
        <svg viewBox="0 0 600 140" className="h-36 w-full" role="img" aria-label="Piano keyboard diagram">
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={20 + i * 40} y="20" width="38" height="100" rx="3" fill="#F1F3F7" stroke="#343C50" />
          ))}
          {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => (
            <rect key={`b${i}`} x={20 + i * 40 + 26} y="20" width="24" height="60" rx="2" fill="#151923" stroke="#343C50" />
          ))}
          <text x="30" y="135" fill="#E8B85C" fontSize="11">C4</text>
          <text x="510" y="135" fill="#E8B85C" fontSize="11">B4</text>
        </svg>
      );
    case 'room':
      return (
        <svg viewBox="0 0 600 150" className="h-36 w-full" role="img" aria-label="Room reflection geometry diagram">
          <rect x="30" y="15" width="540" height="115" fill="#10131B" stroke="#343C50" />
          <rect x="90" y="55" width="18" height="18" rx="2" fill="#E8B85C" />
          <circle cx="380" cy="64" r="9" fill="#4FE0C0" />
          <line x1="108" y1="64" x2="380" y2="64" stroke="#E8B85C" strokeWidth="2" />
          <path d="M108 64 L300 15 L380 64" fill="none" stroke="#4FE0C0" strokeDasharray="4 4" strokeWidth="1.5" />
          <path d="M108 64 L240 130 L380 64" fill="none" stroke="#8CF2DA" strokeDasharray="4 4" strokeWidth="1.5" />
          <text x="90" y="93" fill="#E8B85C" fontSize="10">Monitor</text>
          <text x="360" y="93" fill="#4FE0C0" fontSize="10">Listener</text>
        </svg>
      );
  }
}
