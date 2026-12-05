import React from 'react';
import { iso, isoBoxFaces, isoDiamond, isoPyramidFaces, pts } from './isoMath';
import { SensorHealthStatus, SystemStatus, ValveCommandState } from '../../types/flowbalance';

/* ============================================================================
   TH10-INSPIRED LAYERED STONE & METAL DEFENSIVE WALLS
   ============================================================================ */
export const WallSegment3D: React.FC<{
  gx: number;
  gy: number;
  dx: number;
  dy: number;
  status: SystemStatus;
  onClick?: () => void;
}> = ({ gx, gy, dx, dy, status, onClick }) => {
  const base = isoBoxFaces(gx, gy, dx, dy, 16, 0);
  const cap = isoBoxFaces(gx + 0.06, gy + 0.06, dx - 0.12, dy - 0.12, 5, 16);
  const accentColor =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  const topMidA = iso(gx + 0.12, gy + 0.12, 21.5);
  const topMidB = iso(gx + dx - 0.12, gy + dy - 0.12, 21.5);

  return (
    <g className={onClick ? 'cursor-pointer' : ''} onClick={onClick}>
      <polygon points={base.shadow} fill="#16280E" opacity="0.38" />
      <polygon points={base.left} fill="#36323B" stroke="#1E1B22" strokeWidth="1" />
      <polygon points={base.right} fill="#25222A" stroke="#1E1B22" strokeWidth="1" />
      <polygon points={base.top} fill="#4D4854" stroke="#1E1B22" strokeWidth="1" />
      {/* Metallic Gold & Energy Crest */}
      <polygon points={cap.left} fill="#78633A" stroke="#2A1D12" strokeWidth="0.9" />
      <polygon points={cap.right} fill="#5C4A28" stroke="#2A1D12" strokeWidth="0.9" />
      <polygon points={cap.top} fill="#B38A3C" stroke="#2A1D12" strokeWidth="0.9" />
      <line
        x1={topMidA.x}
        y1={topMidA.y}
        x2={topMidB.x}
        y2={topMidB.y}
        stroke={accentColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.9"
      />
    </g>
  );
};

/* ============================================================================
   1. PIPELINE KINGDOM TOWN HALL (TH10-GRADE MULTI-TIER FORTRESS)
   ============================================================================ */
export const TownHallStructure: React.FC<{
  gx: number;
  gy: number;
  level: number;
  status: SystemStatus;
}> = ({ gx, gy, level, status }) => {
  // Stepped Stone Plinth
  const plinth = isoBoxFaces(gx - 0.3, gy - 0.3, 4.6, 4.6, 12, 0);
  // Main Citadel Keep
  const keep = isoBoxFaces(gx + 0.1, gy + 0.1, 3.8, 3.8, 34, 12);
  // Upper Command Tier
  const upper = isoBoxFaces(gx + 0.75, gy + 0.75, 2.5, 2.5, 24, 46);
  // Corner Bastions
  const bastionFL = isoBoxFaces(gx - 0.15, gy + 3.05, 1.0, 1.0, 42, 12);
  const bastionFR = isoBoxFaces(gx + 3.05, gy + 3.05, 1.0, 1.0, 46, 12);
  const bastionBR = isoBoxFaces(gx + 3.05, gy - 0.15, 1.0, 1.0, 42, 12);

  // Roofs
  const mainRoof = isoPyramidFaces(gx + 0.55, gy + 0.55, 2.9, 2.9, 24, 70);
  const crown = isoPyramidFaces(gx + 1.35, gy + 1.35, 1.3, 1.3, 18, 86);

  // TH10 crimson/obsidian/gold palette scaling subtly with TH level
  const roofLeft = level >= 4 ? '#991B1B' : level === 3 ? '#0F766E' : level === 2 ? '#B45309' : '#B91C1C';
  const roofRight = level >= 4 ? '#7F1D1D' : level === 3 ? '#115E59' : level === 2 ? '#92400E' : '#991B1B';
  const coreGlow =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  const doorBaseL = iso(gx + 1.5, gy + 3.92, 12);
  const doorBaseR = iso(gx + 2.5, gy + 3.92, 12);
  const doorTopL = iso(gx + 1.5, gy + 3.92, 32);
  const doorTopR = iso(gx + 2.5, gy + 3.92, 32);

  const win1 = iso(gx + 3.92, gy + 1.4, 28);
  const win2 = iso(gx + 3.92, gy + 2.6, 28);
  const orb = iso(gx + 2.0, gy + 2.0, 108);
  const bannerTop = iso(gx + 0.7, gy + 3.93, 42);
  const bannerBot = iso(gx + 0.7, gy + 3.93, 21);

  return (
    <g>
      {/* Ambient Shadow */}
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.45" />
      <polygon points={keep.shadow} fill="#14240C" opacity="0.35" />

      {/* Courtyard Stairs (front SW) */}
      <polygon
        points={isoDiamond(gx + 1.2, gy + 4.3, 1.6, 0.7, 2)}
        fill="#94A3B8"
        stroke="#334155"
        strokeWidth="1.2"
      />

      {/* Stepped Plinth */}
      <polygon points={plinth.left} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.right} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.top} fill="#94A3B8" stroke="#1E293B" strokeWidth="1.2" />

      {/* Main Keep */}
      <polygon points={keep.left} fill="#3F3A47" stroke="#1C1921" strokeWidth="1.4" />
      <polygon points={keep.right} fill="#2B2732" stroke="#1C1921" strokeWidth="1.4" />
      <polygon points={keep.top} fill="#5B5566" stroke="#1C1921" strokeWidth="1.4" />

      {/* Gold Trim Band around Keep */}
      <line
        x1={iso(gx + 0.1, gy + 3.9, 44).x}
        y1={iso(gx + 0.1, gy + 3.9, 44).y}
        x2={iso(gx + 3.9, gy + 3.9, 44).x}
        y2={iso(gx + 3.9, gy + 3.9, 44).y}
        stroke="#F5C542"
        strokeWidth="3.2"
      />
      <line
        x1={iso(gx + 3.9, gy + 3.9, 44).x}
        y1={iso(gx + 3.9, gy + 3.9, 44).y}
        x2={iso(gx + 3.9, gy + 0.1, 44).x}
        y2={iso(gx + 3.9, gy + 0.1, 44).y}
        stroke="#C98F1B"
        strokeWidth="3.2"
      />

      {/* Studded Oak & Brass Citadel Gate */}
      <polygon
        points={pts([doorBaseL, doorBaseR, doorTopR, doorTopL])}
        fill="#5C3618"
        stroke="#F5C542"
        strokeWidth="2"
      />
      <line
        x1={(doorBaseL.x + doorBaseR.x) / 2}
        y1={(doorBaseL.y + doorBaseR.y) / 2}
        x2={(doorTopL.x + doorTopR.x) / 2}
        y2={(doorTopL.y + doorTopR.y) / 2}
        stroke="#2E1A0B"
        strokeWidth="1.8"
      />

      {/* Glowing Hydro Windows on SE Facade */}
      {[win1, win2].map((w, idx) => (
        <g key={idx}>
          <ellipse cx={w.x} cy={w.y} rx="5" ry="7.5" fill={coreGlow} stroke="#F5C542" strokeWidth="1.4" />
        </g>
      ))}

      {/* Decorative FlowBalance Banner */}
      <line x1={bannerTop.x} y1={bannerTop.y} x2={bannerBot.x} y2={bannerBot.y} stroke="#B91C1C" strokeWidth="8" />
      <line x1={bannerTop.x} y1={bannerTop.y + 4} x2={bannerBot.x} y2={bannerBot.y - 3} stroke="#F5C542" strokeWidth="2.5" />

      {/* Corner Bastion Turrets */}
      {[bastionFL, bastionBR, bastionFR].map((b, i) => (
        <g key={i}>
          <polygon points={b.left} fill="#524C5C" stroke="#1E1B24" strokeWidth="1.2" />
          <polygon points={b.right} fill="#36323E" stroke="#1E1B24" strokeWidth="1.2" />
          <polygon points={b.top} fill="#F5C542" stroke="#5C4212" strokeWidth="1.2" />
        </g>
      ))}

      {/* Upper Command Tier */}
      <polygon points={upper.left} fill="#4A4454" stroke="#1E1B24" strokeWidth="1.3" />
      <polygon points={upper.right} fill="#312D38" stroke="#1E1B24" strokeWidth="1.3" />
      <polygon points={upper.top} fill="#696275" stroke="#1E1B24" strokeWidth="1.3" />

      {/* Hipped Crimson & Gold Roof */}
      <polygon points={mainRoof.backLeftFace} fill={roofRight} stroke="#2A1D12" strokeWidth="1.2" />
      <polygon points={mainRoof.backRightFace} fill={roofRight} stroke="#2A1D12" strokeWidth="1.2" />
      <polygon points={mainRoof.leftFace} fill={roofLeft} stroke="#2A1D12" strokeWidth="1.5" />
      <polygon points={mainRoof.rightFace} fill={roofRight} stroke="#2A1D12" strokeWidth="1.5" />

      {/* Golden Spire Crown */}
      <polygon points={crown.leftFace} fill="#F5C542" stroke="#785314" strokeWidth="1.3" />
      <polygon points={crown.rightFace} fill="#C98F1B" stroke="#785314" strokeWidth="1.3" />

      {/* Hydro-Core Energy Crystal Orb */}
      <circle cx={orb.x} cy={orb.y} r="9" fill={coreGlow} stroke="#FFF8E7" strokeWidth="2" />
      <circle cx={orb.x - 2.5} cy={orb.y - 2.5} r="3" fill="#FFFFFF" opacity="0.75" />
    </g>
  );
};

/* ============================================================================
   2. WATER COLLECTOR (SUBSTANTIAL INLET PUMPING STATION & WATERWHEEL)
   ============================================================================ */
export const WaterCollectorStructure: React.FC<{
  gx: number;
  gy: number;
  flowActive: boolean;
  sensorStatus: SensorHealthStatus;
  reducedMotion: boolean;
}> = ({ gx, gy, flowActive, sensorStatus, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.8, 2.8, 18, 0);
  const tank = isoBoxFaces(gx + 0.3, gy + 0.3, 1.4, 1.4, 24, 18);
  const roof = isoPyramidFaces(gx + 0.2, gy + 0.2, 1.6, 1.6, 14, 42);
  const wheelCenter = iso(gx + 0.05, gy + 1.8, 16);
  const glassTop = iso(gx + 2.1, gy + 1.1, 34);
  const glassBot = iso(gx + 2.1, gy + 1.1, 18);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#5D6B7A" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.right} fill="#414D59" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.top} fill="#8292A3" stroke="#1E293B" strokeWidth="1.3" />

      {/* Copper / Blue Sight-Glass Meter Cylinder */}
      <rect
        x={glassTop.x - 9}
        y={glassTop.y}
        width="18"
        height={glassBot.y - glassTop.y}
        rx="4"
        fill={sensorStatus === 'OK' ? '#2997FF' : '#D97706'}
        stroke="#B45309"
        strokeWidth="2.2"
      />
      <ellipse cx={glassTop.x} cy={glassTop.y} rx="9" ry="4" fill="#93C5FD" stroke="#B45309" strokeWidth="1.8" />

      {/* Pump House */}
      <polygon points={tank.left} fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.3" />
      <polygon points={tank.right} fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.3" />
      <polygon points={roof.leftFace} fill="#B45309" stroke="#451A03" strokeWidth="1.3" />
      <polygon points={roof.rightFace} fill="#92400E" stroke="#451A03" strokeWidth="1.3" />

      {/* Rotating Isometric Waterwheel */}
      <g
        transform={`translate(${wheelCenter.x}, ${wheelCenter.y})`}
        className={flowActive && !reducedMotion ? 'animate-wheel-spin' : ''}
      >
        <circle cx="0" cy="0" r="14" fill="none" stroke="#78350F" strokeWidth="4.5" />
        <circle cx="0" cy="0" r="10" fill="none" stroke="#F5C542" strokeWidth="1.5" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#78350F" strokeWidth="3" />
        <line x1="0" y1="-14" x2="0" y2="14" stroke="#78350F" strokeWidth="3" />
      </g>

      {sensorStatus !== 'OK' && (
        <g transform={`translate(${glassTop.x}, ${glassTop.y - 16})`}>
          <circle cx="0" cy="0" r="10" fill="#F59E0B" stroke="#2A1D12" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#2A1D12" fontSize="12" fontWeight="900">
            !
          </text>
        </g>
      )}
    </g>
  );
};

/* ============================================================================
   3. DISTRIBUTION COLLECTOR (OUTLET METERING & MANIFOLD STATION)
   ============================================================================ */
export const DistributionCollectorStructure: React.FC<{
  gx: number;
  gy: number;
  sensorStatus: SensorHealthStatus;
}> = ({ gx, gy, sensorStatus }) => {
  const base = isoBoxFaces(gx, gy, 2.8, 2.8, 16, 0);
  const house = isoBoxFaces(gx + 0.4, gy + 0.4, 1.9, 1.8, 22, 16);
  const roof = isoPyramidFaces(gx + 0.3, gy + 0.3, 2.1, 2.0, 14, 38);
  const dialPos = iso(gx + 2.32, gy + 1.3, 27);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#64748B" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.right} fill="#475569" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={base.top} fill="#94A3B8" stroke="#1E293B" strokeWidth="1.3" />

      <polygon points={house.left} fill="#0F766E" stroke="#134E4A" strokeWidth="1.3" />
      <polygon points={house.right} fill="#115E59" stroke="#134E4A" strokeWidth="1.3" />
      <polygon points={roof.leftFace} fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
      <polygon points={roof.rightFace} fill="#B45309" stroke="#78350F" strokeWidth="1.3" />

      {/* Brass Flow Dial Gauge */}
      <circle
        cx={dialPos.x}
        cy={dialPos.y}
        r="7.5"
        fill={sensorStatus === 'OK' ? '#ECFDF5' : '#FEF3C7'}
        stroke="#F5C542"
        strokeWidth="2.2"
      />
      <line
        x1={dialPos.x}
        y1={dialPos.y}
        x2={dialPos.x + 4}
        y2={dialPos.y - 3}
        stroke="#166534"
        strokeWidth="1.8"
      />

      {sensorStatus !== 'OK' && (
        <g transform={`translate(${dialPos.x}, ${dialPos.y - 24})`}>
          <circle cx="0" cy="0" r="10" fill="#F59E0B" stroke="#2A1D12" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#2A1D12" fontSize="12" fontWeight="900">
            !
          </text>
        </g>
      )}
    </g>
  );
};

/* ============================================================================
   4. WATER STORAGE (REINFORCED RESERVOIR TANK WITH WATER LEVEL)
   ============================================================================ */
export const WaterStorageStructure: React.FC<{
  gx: number;
  gy: number;
  volumeLitres: number;
}> = ({ gx, gy, volumeLitres }) => {
  const plinth = isoBoxFaces(gx, gy, 2.7, 2.7, 10, 0);
  const center = iso(gx + 1.35, gy + 1.35, 10);
  const fillPct = Math.min(0.88, Math.max(0.28, (volumeLitres % 300) / 300));
  const tankH = 38;
  const waterH = Math.round(tankH * fillPct);

  return (
    <g>
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={plinth.left} fill="#57534E" stroke="#292524" strokeWidth="1.2" />
      <polygon points={plinth.right} fill="#44403C" stroke="#292524" strokeWidth="1.2" />
      <polygon points={plinth.top} fill="#78716C" stroke="#292524" strokeWidth="1.2" />

      {/* Tank Glass Cylinder */}
      <rect
        x={center.x - 24}
        y={center.y - tankH}
        width="48"
        height={tankH}
        rx="6"
        fill="#BAE6FD"
        fillOpacity="0.45"
        stroke="#4E331B"
        strokeWidth="2.5"
      />
      {/* Dynamic Water Fill */}
      <rect
        x={center.x - 22}
        y={center.y - waterH}
        width="44"
        height={waterH - 1}
        rx="4"
        fill="#2997FF"
        fillOpacity="0.85"
      />
      {/* Iron Reinforcement Hoops */}
      <line x1={center.x - 24} y1={center.y - 14} x2={center.x + 24} y2={center.y - 14} stroke="#334155" strokeWidth="3.5" />
      <line x1={center.x - 24} y1={center.y - 27} x2={center.x + 24} y2={center.y - 27} stroke="#334155" strokeWidth="3.5" />
      {/* Top Cap */}
      <ellipse cx={center.x} cy={center.y - tankH} rx="24" ry="9" fill="#64748B" stroke="#1E293B" strokeWidth="2" />
      <ellipse cx={center.x} cy={center.y - tankH - 4} rx="10" ry="4" fill="#F5C542" stroke="#78350F" strokeWidth="1.5" />
    </g>
  );
};

/* ============================================================================
   5. DEFENSIVE TOWERS (FLOW WATCHTOWER, ANOMALY TOWER, COMM TOWER, ISOLATION TOWER)
   ============================================================================ */
export const WatchtowerStructure: React.FC<{
  gx: number;
  gy: number;
  status: SystemStatus;
  reducedMotion: boolean;
}> = ({ gx, gy, status, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.0, 2.0, 14, 0);
  const shaft = isoBoxFaces(gx + 0.3, gy + 0.3, 1.4, 1.4, 34, 14);
  const deck = isoBoxFaces(gx + 0.05, gy + 0.05, 1.9, 1.9, 8, 48);
  const roof = isoPyramidFaces(gx + 0.05, gy + 0.05, 1.9, 1.9, 14, 56);
  const beacon = iso(gx + 1.0, gy + 1.0, 76);

  const glow =
    status === 'SUSPECTED_BURST'
      ? '#EF4444'
      : status === 'POSSIBLE_LEAK' || status === 'SENSOR_FAULT'
      ? '#F59E0B'
      : '#22C55E';

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.right} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.top} fill="#94A3B8" stroke="#1E293B" strokeWidth="1.2" />

      <polygon points={shaft.left} fill="#78716C" stroke="#292524" strokeWidth="1.2" />
      <polygon points={shaft.right} fill="#57534E" stroke="#292524" strokeWidth="1.2" />

      <polygon points={deck.left} fill="#7D5128" stroke="#3B2411" strokeWidth="1.2" />
      <polygon points={deck.right} fill="#5C3A1B" stroke="#3B2411" strokeWidth="1.2" />
      <polygon points={deck.top} fill="#A36F3B" stroke="#3B2411" strokeWidth="1.2" />

      <polygon points={roof.leftFace} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={roof.rightFace} fill="#334155" stroke="#1E293B" strokeWidth="1.2" />

      <circle
        cx={beacon.x}
        cy={beacon.y}
        r="7.5"
        fill={glow}
        stroke="#FFF8E7"
        strokeWidth="2"
        className={!reducedMotion && (status === 'SUSPECTED_BURST' || status === 'POSSIBLE_LEAK') ? 'animate-pulse' : ''}
      />
    </g>
  );
};

export const AnomalyTowerStructure: React.FC<{
  gx: number;
  gy: number;
  status: SystemStatus;
  reducedMotion: boolean;
}> = ({ gx, gy, status, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.0, 2.0, 16, 0);
  const spire = isoPyramidFaces(gx + 0.25, gy + 0.25, 1.5, 1.5, 48, 16);
  const crystal = iso(gx + 1.0, gy + 1.0, 72);
  const glow =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#3B3545" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={base.right} fill="#282330" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={base.top} fill="#524A61" stroke="#1E1B24" strokeWidth="1.2" />

      <polygon points={spire.leftFace} fill="#4C445C" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={spire.rightFace} fill="#322C3D" stroke="#1E1B24" strokeWidth="1.2" />

      <ellipse
        cx={crystal.x}
        cy={crystal.y + 8}
        rx="13"
        ry="5"
        fill="none"
        stroke="#F5C542"
        strokeWidth="2"
      />
      <polygon
        points={`${crystal.x},${crystal.y - 10} ${crystal.x + 7},${crystal.y} ${crystal.x},${crystal.y + 8} ${crystal.x - 7},${crystal.y}`}
        fill={glow}
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className={!reducedMotion ? 'animate-float-gentle' : ''}
      />
    </g>
  );
};

export const CommTowerStructure: React.FC<{
  gx: number;
  gy: number;
  commLost: boolean;
}> = ({ gx, gy, commLost }) => {
  const base = isoBoxFaces(gx, gy, 1.9, 1.9, 14, 0);
  const mastBase = iso(gx + 0.95, gy + 0.95, 14);
  const mastTop = iso(gx + 0.95, gy + 0.95, 68);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.38" />
      <polygon points={base.left} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.right} fill="#334155" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={base.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />

      {/* Iron Lattice Spire */}
      <line x1={mastBase.x - 10} y1={mastBase.y} x2={mastTop.x} y2={mastTop.y} stroke="#CBD5E1" strokeWidth="2.5" />
      <line x1={mastBase.x + 10} y1={mastBase.y} x2={mastTop.x} y2={mastTop.y} stroke="#94A3B8" strokeWidth="2.5" />
      <line x1={mastBase.x - 5} y1={mastBase.y - 24} x2={mastBase.x + 5} y2={mastBase.y - 24} stroke="#F5C542" strokeWidth="2" />

      <circle
        cx={mastTop.x}
        cy={mastTop.y}
        r="6"
        fill={commLost ? '#EF4444' : '#22C55E'}
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
    </g>
  );
};

/* ============================================================================
   6. EMERGENCY ISOLATION TOWER (FORTIFIED SOLENOID VALVE BASTION)
   ============================================================================ */
export const IsolationTowerStructure: React.FC<{
  gx: number;
  gy: number;
  valveCommand: ValveCommandState;
  sensorFault: boolean;
}> = ({ gx, gy, valveCommand, sensorFault }) => {
  const plinth = isoBoxFaces(gx, gy, 2.5, 2.5, 14, 0);
  const tower = isoBoxFaces(gx + 0.25, gy + 0.25, 2.0, 2.0, 28, 14);
  const wheel = iso(gx + 1.25, gy + 2.28, 28);
  const beacon = iso(gx + 1.25, gy + 1.25, 52);
  const isClosed = valveCommand === 'CLOSE_COMMAND_ISSUED';

  return (
    <g>
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.45" />
      <polygon points={plinth.left} fill="#475569" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={plinth.right} fill="#334155" stroke="#1E293B" strokeWidth="1.3" />
      <polygon points={plinth.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.3" />

      {/* Fortified Iron Bastion */}
      <polygon points={tower.left} fill="#3F3F46" stroke="#18181B" strokeWidth="1.4" />
      <polygon points={tower.right} fill="#27272A" stroke="#18181B" strokeWidth="1.4" />
      <polygon points={tower.top} fill="#71717A" stroke="#18181B" strokeWidth="1.4" />

      {/* Mechanical Solenoid Valve Handwheel */}
      <circle
        cx={wheel.x}
        cy={wheel.y}
        r="11"
        fill="none"
        stroke={isClosed ? '#EF4444' : '#22C55E'}
        strokeWidth="4"
      />
      <line x1={wheel.x - 10} y1={wheel.y} x2={wheel.x + 10} y2={wheel.y} stroke="#F5C542" strokeWidth="2.5" />
      <line x1={wheel.x} y1={wheel.y - 10} x2={wheel.x} y2={wheel.y + 10} stroke="#F5C542" strokeWidth="2.5" />

      {/* Top Valve Actuator Dome */}
      <circle
        cx={beacon.x}
        cy={beacon.y}
        r="9"
        fill={isClosed ? '#D92D20' : '#16A34A'}
        stroke="#F5C542"
        strokeWidth="2.2"
      />

      {/* Sensor Fault Smoke / Crack visual */}
      {sensorFault && (
        <g>
          <path
            d={`M ${beacon.x - 14} ${beacon.y + 10} L ${beacon.x - 4} ${beacon.y + 18} L ${beacon.x - 10} ${beacon.y + 26}`}
            stroke="#F59E0B"
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx={beacon.x + 14} cy={beacon.y - 12} r="7" fill="#CBD5E1" opacity="0.7" />
        </g>
      )}
    </g>
  );
};

/* ============================================================================
   7. BUILDER'S WORKSHOP (WOODEN & STONE REPAIR FORGE)
   ============================================================================ */
export const BuilderWorkshopStructure: React.FC<{
  gx: number;
  gy: number;
  reducedMotion: boolean;
}> = ({ gx, gy, reducedMotion }) => {
  const base = isoBoxFaces(gx, gy, 2.7, 2.5, 10, 0);
  const hut = isoBoxFaces(gx + 0.2, gy + 0.2, 2.2, 2.0, 20, 10);
  const roof = isoPyramidFaces(gx + 0.1, gy + 0.1, 2.4, 2.2, 16, 30);
  const gear = iso(gx + 2.42, gy + 1.2, 22);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={base.left} fill="#78716C" stroke="#292524" strokeWidth="1.2" />
      <polygon points={base.right} fill="#57534E" stroke="#292524" strokeWidth="1.2" />
      <polygon points={base.top} fill="#A8A29E" stroke="#292524" strokeWidth="1.2" />

      <polygon points={hut.left} fill="#B45309" stroke="#451A03" strokeWidth="1.3" />
      <polygon points={hut.right} fill="#92400E" stroke="#451A03" strokeWidth="1.3" />
      <polygon points={roof.leftFace} fill="#78350F" stroke="#2A1D12" strokeWidth="1.3" />
      <polygon points={roof.rightFace} fill="#5C280B" stroke="#2A1D12" strokeWidth="1.3" />

      {/* Mechanical Gearwheel on Workshop Wall */}
      <g
        transform={`translate(${gear.x}, ${gear.y})`}
        className={!reducedMotion ? 'animate-wheel-spin' : ''}
      >
        <circle cx="0" cy="0" r="8" fill="#F5C542" stroke="#451A03" strokeWidth="2" />
        <circle cx="0" cy="0" r="3" fill="#451A03" />
      </g>
    </g>
  );
};

/* ============================================================================
   9. PIPELINE ZONE DISTRICT PAVILIONS (ZONE A PROTOTYPE + ZONES B-D SIMULATED)
   ============================================================================ */
export const DistrictPavilionStructure: React.FC<{
  gx: number;
  gy: number;
  roofColor: string;
  wallColor: string;
  highlightColor?: string | null;
}> = ({ gx, gy, roofColor, wallColor, highlightColor }) => {
  const base = isoBoxFaces(gx, gy, 2.2, 2.2, 8, 0);
  const body = isoBoxFaces(gx + 0.25, gy + 0.25, 1.7, 1.7, 16, 8);
  const roof = isoPyramidFaces(gx + 0.15, gy + 0.15, 1.9, 1.9, 13, 24);

  return (
    <g>
      {highlightColor && (
        <polygon
          points={isoDiamond(gx - 0.35, gy - 0.35, 2.9, 2.9, 1)}
          fill={highlightColor}
          fillOpacity="0.28"
          stroke={highlightColor}
          strokeWidth="2.5"
        />
      )}
      <polygon points={base.shadow} fill="#14240C" opacity="0.38" />
      <polygon points={base.left} fill="#78716C" stroke="#292524" strokeWidth="1.1" />
      <polygon points={base.right} fill="#57534E" stroke="#292524" strokeWidth="1.1" />
      <polygon points={base.top} fill="#A8A29E" stroke="#292524" strokeWidth="1.1" />

      <polygon points={body.left} fill={wallColor} stroke="#2A1D12" strokeWidth="1.2" />
      <polygon points={body.right} fill={wallColor} stroke="#2A1D12" strokeWidth="1.2" opacity="0.88" />
      <polygon points={roof.leftFace} fill={roofColor} stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={roof.rightFace} fill={roofColor} stroke="#1E1B24" strokeWidth="1.2" opacity="0.82" />
    </g>
  );
};

/* ============================================================================
   ENVIRONMENTAL PROPS (TREES, BOULDERS, LAMP POSTS, BRIDGE)
   ============================================================================ */
export const PineTreeProp: React.FC<{ gx: number; gy: number; scale?: number }> = ({
  gx,
  gy,
  scale = 1,
}) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y}) scale(${scale})`}>
      <ellipse cx="3" cy="5" rx="14" ry="7" fill="#182C0E" opacity="0.38" />
      <rect x="-3" y="-6" width="6" height="10" fill="#5C3618" />
      <polygon points="-15,-4 0,-26 15,-4" fill="#1F5E24" stroke="#133D17" strokeWidth="1" />
      <polygon points="-12,-14 0,-36 12,-14" fill="#2A7A30" stroke="#133D17" strokeWidth="1" />
      <polygon points="-8,-25 0,-44 8,-25" fill="#3B9B42" stroke="#133D17" strokeWidth="1" />
    </g>
  );
};

export const OakTreeProp: React.FC<{ gx: number; gy: number; scale?: number }> = ({
  gx,
  gy,
  scale = 1,
}) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y}) scale(${scale})`}>
      <ellipse cx="4" cy="5" rx="17" ry="8" fill="#182C0E" opacity="0.38" />
      <rect x="-4" y="-8" width="8" height="12" rx="2" fill="#6E4423" />
      <circle cx="0" cy="-16" r="15" fill="#2F7A23" />
      <circle cx="-8" cy="-19" r="11" fill="#469F34" />
      <circle cx="8" cy="-18" r="10" fill="#3B8D2C" />
    </g>
  );
};

export const BoulderProp: React.FC<{ gx: number; gy: number }> = ({ gx, gy }) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <ellipse cx="2" cy="4" rx="14" ry="6" fill="#182C0E" opacity="0.35" />
      <polygon points="-12,2 -7,-10 5,-12 13,-2 8,5 -7,5" fill="#78716C" stroke="#44403C" strokeWidth="1.2" />
      <polygon points="-7,-10 5,-12 7,-3 -4,-2" fill="#A8A29E" />
    </g>
  );
};

export const LanternProp: React.FC<{ gx: number; gy: number }> = ({ gx, gy }) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <rect x="-2" y="-16" width="4" height="16" fill="#334155" />
      <circle cx="0" cy="-18" r="4.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
    </g>
  );
};

/* ============================================================================
   MAIN WATER DISTRIBUTION HUB & SENSOR DEFENSE TOWER (NEW CORE/COMPARTMENT DEFENSES)
   ============================================================================ */
export const DistributionHubStructure: React.FC<{
  gx: number;
  gy: number;
  status: SystemStatus;
}> = ({ gx, gy, status }) => {
  const plinth = isoBoxFaces(gx, gy, 2.4, 2.4, 10, 0);
  const body = isoBoxFaces(gx + 0.25, gy + 0.25, 1.9, 1.9, 20, 10);
  const roof = isoPyramidFaces(gx + 0.2, gy + 0.2, 2.0, 2.0, 12, 30);
  const dome = iso(gx + 1.2, gy + 1.2, 46);
  const glow =
    status === 'SUSPECTED_BURST' ? '#EF4444' : status === 'POSSIBLE_LEAK' ? '#F59E0B' : '#38BDF8';

  return (
    <g>
      <polygon points={plinth.shadow} fill="#14240C" opacity="0.4" />
      <polygon points={plinth.left} fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.right} fill="#334155" stroke="#1E293B" strokeWidth="1.2" />
      <polygon points={plinth.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.2" />

      <polygon points={body.left} fill="#1E3A8A" stroke="#172554" strokeWidth="1.2" />
      <polygon points={body.right} fill="#172554" stroke="#0F172A" strokeWidth="1.2" />
      <polygon points={roof.leftFace} fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
      <polygon points={roof.rightFace} fill="#64748B" stroke="#334155" strokeWidth="1.2" />

      <circle cx={dome.x} cy={dome.y} r="6.5" fill={glow} stroke="#F5C542" strokeWidth="2" />
    </g>
  );
};

export const SensorDefenseTowerStructure: React.FC<{
  gx: number;
  gy: number;
  sensorStatus: SensorHealthStatus;
}> = ({ gx, gy, sensorStatus }) => {
  const base = isoBoxFaces(gx, gy, 1.8, 1.8, 12, 0);
  const turret = isoBoxFaces(gx + 0.25, gy + 0.25, 1.3, 1.3, 22, 12);
  const cap = isoPyramidFaces(gx + 0.2, gy + 0.2, 1.4, 1.4, 12, 34);
  const orb = iso(gx + 0.9, gy + 0.9, 50);

  return (
    <g>
      <polygon points={base.shadow} fill="#14240C" opacity="0.38" />
      <polygon points={base.left} fill="#475569" stroke="#1E293B" strokeWidth="1.1" />
      <polygon points={base.right} fill="#334155" stroke="#1E293B" strokeWidth="1.1" />
      <polygon points={base.top} fill="#64748B" stroke="#1E293B" strokeWidth="1.1" />

      <polygon points={turret.left} fill="#524B5C" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={turret.right} fill="#36323D" stroke="#1E1B24" strokeWidth="1.2" />
      <polygon points={cap.leftFace} fill="#C99635" stroke="#451A03" strokeWidth="1.1" />
      <polygon points={cap.rightFace} fill="#8C672A" stroke="#451A03" strokeWidth="1.1" />

      <circle
        cx={orb.x}
        cy={orb.y}
        r="5.5"
        fill={sensorStatus === 'OK' ? '#22C55E' : '#F59E0B'}
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
    </g>
  );
};

export const BushClusterProp: React.FC<{ gx: number; gy: number }> = ({ gx, gy }) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <ellipse cx="1" cy="3" rx="12" ry="5" fill="#182C0E" opacity="0.32" />
      <circle cx="-5" cy="-2" r="7" fill="#2E7D22" />
      <circle cx="5" cy="-1" r="6.5" fill="#3B962B" />
      <circle cx="0" cy="-5" r="7.5" fill="#4BAE38" />
    </g>
  );
};

export const BannerFlagProp: React.FC<{ gx: number; gy: number; color?: string }> = ({
  gx,
  gy,
  color = '#B91C1C',
}) => {
  const p = iso(gx, gy, 0);
  return (
    <g transform={`translate(${p.x}, ${p.y})`}>
      <line x1="0" y1="2" x2="0" y2="-24" stroke="#4E331B" strokeWidth="2.5" />
      <polygon points="1,-23 15,-18 1,-13" fill={color} stroke="#F5C542" strokeWidth="1" />
    </g>
  );
};

export const WoodenFenceProp: React.FC<{ gx: number; gy: number; dx: number; dy: number }> = ({
  gx,
  gy,
  dx,
  dy,
}) => {
  const a = iso(gx, gy, 0);
  const b = iso(gx + dx, gy + dy, 0);
  return (
    <g>
      <line x1={a.x} y1={a.y - 6} x2={b.x} y2={b.y - 6} stroke="#78350F" strokeWidth="3" />
      <line x1={a.x} y1={a.y - 12} x2={b.x} y2={b.y - 12} stroke="#92400E" strokeWidth="3" />
      <line x1={a.x} y1={a.y + 2} x2={a.x} y2={a.y - 15} stroke="#451A03" strokeWidth="3.5" />
      <line x1={b.x} y1={b.y + 2} x2={b.x} y2={b.y - 15} stroke="#451A03" strokeWidth="3.5" />
    </g>
  );
};
