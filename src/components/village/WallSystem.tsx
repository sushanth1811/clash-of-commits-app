import React from 'react';
import { iso, isoBoxFaces } from './isoMath';
import { SystemStatus } from '../../types/flowbalance';

export interface WallTile {
  gx: number;
  gy: number;
  isPipeGate?: boolean;
}

/**
 * Generates an asymmetric, multi-compartment Clash-of-Clans TH10-inspired wall layout
 * on a 40x40 grid (center Town Hall around 18..22, 18..22).
 */
export function buildBaseWallNetwork(): {
  tiles: WallTile[];
  tileSet: Set<string>;
} {
  const coords = new Map<string, WallTile>();

  const addLine = (x1: number, y1: number, x2: number, y2: number) => {
    const sx = Math.min(x1, x2);
    const ex = Math.max(x1, x2);
    const sy = Math.min(y1, y2);
    const ey = Math.max(y1, y2);
    for (let x = sx; x <= ex; x++) {
      for (let y = sy; y <= ey; y++) {
        coords.set(`${x},${y}`, { gx: x, gy: y });
      }
    }
  };

  const remove = (x: number, y: number) => {
    coords.delete(`${x},${y}`);
  };

  const markPipeGate = (x: number, y: number) => {
    coords.set(`${x},${y}`, { gx: x, gy: y, isPipeGate: true });
  };

  // 1. INNER CITADEL CORE (gx: 14..25, gy: 14..25) — double front bastion & staggered entries
  addLine(14, 14, 25, 14);
  addLine(14, 25, 25, 25);
  addLine(14, 14, 14, 25);
  addLine(25, 14, 25, 25);
  // Staggered defensive entryways
  remove(19, 14);
  remove(25, 20);
  // Core outer shield wall spur (SE double-layer defense)
  addLine(16, 27, 24, 27);
  addLine(27, 16, 27, 24);

  // 2. NORTH-WEST COMPARTMENT — Zone A Kitchen Keep (gx: 7..14, gy: 8..15)
  addLine(7, 8, 15, 8);
  addLine(7, 8, 7, 16);
  addLine(7, 15, 14, 15);
  addLine(14, 8, 14, 14);
  // Flanking NW bastion pocket
  addLine(5, 10, 7, 10);
  addLine(5, 10, 5, 14);
  addLine(5, 14, 7, 14);

  // 3. NORTH-EAST COMPARTMENT — Telemetry, Watch & Comms (gx: 16..30, gy: 6..14)
  addLine(17, 6, 29, 6);
  addLine(29, 6, 29, 15);
  addLine(22, 6, 22, 14); // Internal compartment divider!
  addLine(25, 14, 30, 14);
  // NE spur
  addLine(29, 10, 32, 10);
  addLine(32, 10, 32, 14);

  // 4. WEST COMPARTMENT — Intake Bastion & Main Storage (gx: 6..14, gy: 16..24)
  addLine(6, 16, 6, 24);
  addLine(6, 24, 14, 24);
  addLine(10, 16, 10, 20); // Internal baffle wall

  // 5. SOUTH-WEST COMPARTMENT — Zone B Bathhouse District (gx: 8..16, gy: 24..32)
  addLine(8, 24, 8, 32);
  addLine(8, 32, 17, 32);
  addLine(16, 25, 16, 32);
  // SW corner spur
  addLine(6, 28, 8, 28);
  addLine(6, 28, 6, 31);

  // 6. SOUTH-EAST & EAST COMPARTMENTS — Distribution, Zones C/D & Workshop (gx: 17..32, gy: 15..31)
  addLine(31, 15, 31, 25);
  addLine(26, 24, 31, 24);
  addLine(24, 24, 24, 31);
  addLine(17, 31, 28, 31);
  addLine(28, 24, 28, 31);
  // Outer SE defensive tooth wall
  addLine(31, 20, 33, 20);
  addLine(33, 20, 33, 24);

  // Mark reinforced Pipeline Gate Arches where physical main pipelines pass through walls
  markPipeGate(6, 19);
  markPipeGate(14, 19);
  markPipeGate(25, 18);
  markPipeGate(31, 18);
  markPipeGate(14, 12);
  markPipeGate(15, 25);
  markPipeGate(21, 25);

  const tiles = Array.from(coords.values()).sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
  return { tiles, tileSet: new Set(coords.keys()) };
}

/**
 * Renders a single neighbor-aware 3D isometric TH10-style wall segment.
 * Automatically fuses connecting beams with N, S, E, W adjacent wall tiles.
 */
export const ConnectedWallTile: React.FC<{
  tile: WallTile;
  tileSet: Set<string>;
  status: SystemStatus;
  onClick?: () => void;
}> = ({ tile, tileSet, status, onClick }) => {
  const { gx, gy, isPipeGate } = tile;
  const hasE = tileSet.has(`${gx + 1},${gy}`);
  const hasS = tileSet.has(`${gx},${gy + 1}`);
  const hasW = tileSet.has(`${gx - 1},${gy}`);
  const hasN = tileSet.has(`${gx},${gy - 1}`);

  const h = isPipeGate ? 24 : 21;
  const pillar = isoBoxFaces(gx + 0.14, gy + 0.14, 0.72, 0.72, h, 0);
  const cap = isoBoxFaces(gx + 0.18, gy + 0.18, 0.64, 0.64, 4.5, h);

  // Connecting beams to E (+gx) and S (+gy) neighbors so segments lock seamlessly
  const beamE = hasE ? isoBoxFaces(gx + 0.78, gy + 0.25, 0.44, 0.5, h - 3, 0) : null;
  const beamS = hasS ? isoBoxFaces(gx + 0.25, gy + 0.78, 0.5, 0.44, h - 3, 0) : null;
  const beamW = hasW ? isoBoxFaces(gx - 0.12, gy + 0.25, 0.34, 0.5, h - 3, 0) : null;
  const beamN = hasN ? isoBoxFaces(gx + 0.25, gy - 0.12, 0.5, 0.34, h - 3, 0) : null;

  const runeColor =
    status === 'SUSPECTED_BURST'
      ? '#EF4444'
      : status === 'POSSIBLE_LEAK'
      ? '#F59E0B'
      : '#38BDF8';

  const centerTop = iso(gx + 0.5, gy + 0.5, h + 4.8);

  return (
    <g className={onClick ? 'cursor-pointer hover:brightness-110' : ''} onClick={onClick}>
      {/* Ground Shadow */}
      <polygon points={pillar.shadow} fill="#14240C" opacity="0.38" />

      {/* Back Connectors (N / W) */}
      {beamN && (
        <g>
          <polygon points={beamN.left} fill="#312D38" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamN.right} fill="#232029" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamN.top} fill="#4D4757" stroke="#18151C" strokeWidth="0.7" />
        </g>
      )}
      {beamW && (
        <g>
          <polygon points={beamW.left} fill="#312D38" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamW.right} fill="#232029" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamW.top} fill="#4D4757" stroke="#18151C" strokeWidth="0.7" />
        </g>
      )}

      {/* Main Obsidian & Iron Wall Pillar */}
      <polygon points={pillar.left} fill="#3A3542" stroke="#18151C" strokeWidth="0.9" />
      <polygon points={pillar.right} fill="#26222C" stroke="#18151C" strokeWidth="0.9" />
      <polygon points={pillar.top} fill="#524B5C" stroke="#18151C" strokeWidth="0.9" />

      {/* Metallic Gold/Bronze Cap */}
      <polygon points={cap.left} fill="#8C672A" stroke="#2A1D12" strokeWidth="0.8" />
      <polygon points={cap.right} fill="#664B1D" stroke="#2A1D12" strokeWidth="0.8" />
      <polygon points={cap.top} fill="#C99635" stroke="#2A1D12" strokeWidth="0.8" />

      {/* Front Connectors (E / S) */}
      {beamE && (
        <g>
          <polygon points={beamE.left} fill="#3A3542" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamE.right} fill="#26222C" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamE.top} fill="#9E7630" stroke="#2A1D12" strokeWidth="0.7" />
        </g>
      )}
      {beamS && (
        <g>
          <polygon points={beamS.left} fill="#3A3542" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamS.right} fill="#26222C" stroke="#18151C" strokeWidth="0.7" />
          <polygon points={beamS.top} fill="#9E7630" stroke="#2A1D12" strokeWidth="0.7" />
        </g>
      )}

      {/* Hydro Energy Crest Stud or Pipe Gate Collar */}
      <circle
        cx={centerTop.x}
        cy={centerTop.y}
        r={isPipeGate ? '4' : '2.3'}
        fill={isPipeGate ? '#F5C542' : runeColor}
        stroke="#1E1B24"
        strokeWidth="0.8"
      />
    </g>
  );
};
