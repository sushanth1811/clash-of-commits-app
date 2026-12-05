import React, { useMemo, useRef, useState } from 'react';
import { Compass, Hand, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { VillageBuildingId } from '../../types/flowbalance';
import { iso, isoDiamond, pts } from './isoMath';
import { buildBaseWallNetwork, ConnectedWallTile } from './WallSystem';
import {
  AnomalyTowerStructure,
  BannerFlagProp,
  BoulderProp,
  BuilderWorkshopStructure,
  BushClusterProp,
  CommTowerStructure,
  DistributionCollectorStructure,
  DistributionHubStructure,
  DistrictPavilionStructure,
  IsolationTowerStructure,
  LanternProp,
  OakTreeProp,
  PineTreeProp,
  SensorDefenseTowerStructure,
  TownHallStructure,
  WatchtowerStructure,
  WaterCollectorStructure,
  WaterStorageStructure,
  WoodenFenceProp,
} from './VillageStructures';

interface HoverMeta {
  id: VillageBuildingId;
  title: string;
  subtitle: string;
  reading: string;
  compartment?: { gx: number; gy: number; dx: number; dy: number };
}

interface RenderItem {
  key: string;
  depth: number;
  node: React.ReactNode;
}

export const IsometricVillage: React.FC = () => {
  const {
    telemetry,
    townHallLevel,
    selectedBuilding,
    setSelectedBuilding,
    settings,
    mode,
  } = useFlowBalance();

  const [zoom, setZoom] = useState<number>(1.08);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<HoverMeta | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  const reducedMotion = settings.reducedMotion;
  const isBurst = telemetry.system_status === 'SUSPECTED_BURST';
  const isLeak = telemetry.system_status === 'POSSIBLE_LEAK';
  const isSensorFault = telemetry.system_status === 'SENSOR_FAULT';
  const isCommLoss = telemetry.system_status === 'COMM_FAILURE';
  const isValveClosed = telemetry.valve_command === 'CLOSE_COMMAND_ISSUED';
  const flowActive = !isValveClosed && telemetry.inlet_flow > 0.2 && !isCommLoss;

  const pipeWaterColor = isBurst
    ? '#EF4444'
    : isLeak
    ? '#F59E0B'
    : isSensorFault || isCommLoss
    ? '#94A3B8'
    : '#38BDF8';

  const wallNetwork = useMemo(() => buildBaseWallNetwork(), []);

  // Natural grass mosaic across the entire battlefield
  const terrainTiles = useMemo(() => {
    const tiles: { gx: number; gy: number; color: string }[] = [];
    for (let gx = 0; gx < 40; gx += 4) {
      for (let gy = 0; gy < 40; gy += 4) {
        const idx = ((gx / 4) * 7 + (gy / 4) * 13) % 4;
        const colors = ['#5EA83A', '#66B440', '#569D34', '#6DBE46'];
        tiles.push({ gx, gy, color: colors[idx] });
      }
    }
    return tiles;
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setPan({
      x: Math.max(-520, Math.min(520, dragRef.current.origX + dx)),
      y: Math.max(-340, Math.min(340, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const selectStructure = (id: VillageBuildingId) => {
    if (dragRef.current.moved) return;
    setSelectedBuilding(id);
  };

  const resetCamera = () => {
    setZoom(1.08);
    setPan({ x: 0, y: 0 });
  };

  const interactiveProps = (meta: HoverMeta) => ({
    className: `cursor-pointer transition-all duration-150 ${
      selectedBuilding === meta.id ? 'brightness-110' : 'hover:brightness-105'
    }`,
    onMouseEnter: () => setHovered(meta),
    onMouseLeave: () => setHovered(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      selectStructure(meta.id);
    },
  });

  // Physical metallic pipeline segment renderer
  const renderPhysicalPipe = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    highlightColor: string,
    isAffected = false,
    hasInspectionValve = false
  ) => {
    const pA = iso(ax, ay, 4.5);
    const pB = iso(bx, by, 4.5);
    const mid = iso((ax + bx) / 2, (ay + by) / 2, 4.5);
    const q1 = iso(ax + (bx - ax) * 0.25, ay + (by - ay) * 0.25, 4.5);
    const q3 = iso(ax + (bx - ax) * 0.75, ay + (by - ay) * 0.75, 4.5);

    return (
      <g>
        <line
          x1={pA.x}
          y1={pA.y + 4}
          x2={pB.x}
          y2={pB.y + 4}
          stroke="#14240C"
          strokeOpacity="0.4"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <line
          x1={pA.x}
          y1={pA.y}
          x2={pB.x}
          y2={pB.y}
          stroke="#334155"
          strokeWidth="11"
          strokeLinecap="round"
        />
        {isAffected && (
          <line
            x1={pA.x}
            y1={pA.y}
            x2={pB.x}
            y2={pB.y}
            stroke={highlightColor}
            strokeOpacity="0.55"
            strokeWidth="16"
            strokeLinecap="round"
          />
        )}
        <line
          x1={pA.x}
          y1={pA.y}
          x2={pB.x}
          y2={pB.y}
          stroke={highlightColor}
          strokeOpacity="0.75"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {flowActive && !reducedMotion && (
          <line
            x1={pA.x}
            y1={pA.y}
            x2={pB.x}
            y2={pB.y}
            stroke="#E0F2FE"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={isBurst ? 'animate-pipe-flow-fast' : 'animate-pipe-flow'}
          />
        )}
        {[q1, mid, q3].map((j, idx) => (
          <circle
            key={idx}
            cx={j.x}
            cy={j.y}
            r="4.2"
            fill="#64748B"
            stroke="#1E293B"
            strokeWidth="1.2"
          />
        ))}
        {hasInspectionValve && (
          <g transform={`translate(${mid.x}, ${mid.y - 6})`}>
            <circle cx="0" cy="0" r="5" fill="#F5C542" stroke="#451A03" strokeWidth="1.5" />
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#451A03" strokeWidth="1.4" />
          </g>
        )}
      </g>
    );
  };

  // Build unified depth-sorted list of all 3D walls, buildings, defenses & foreground props
  const depthItems: RenderItem[] = [];

  // 1. Interconnected Wall Network (100+ tiles)
  wallNetwork.tiles.forEach((tile) => {
    depthItems.push({
      key: `w-${tile.gx}-${tile.gy}`,
      depth: tile.gx + tile.gy + 0.5,
      node: (
        <ConnectedWallTile
          tile={tile}
          tileSet={wallNetwork.tileSet}
          status={telemetry.system_status}
          onClick={() => selectStructure('pipeline-walls')}
        />
      ),
    });
  });

  // 2. Central Core Buildings (Town Hall, Distribution Hub, Isolation Tower, Watchtowers)
  depthItems.push({
    key: 'b-townhall',
    depth: 18.0 + 18.0 + 3.2,
    node: (
      <g
        {...interactiveProps({
          id: 'town-hall',
          title: `Pipeline Kingdom Town Hall (Lv.${townHallLevel})`,
          subtitle: 'Central Facility Command & Telemetry Citadel',
          reading: `${telemetry.device_id} • ${mode} MODE`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <TownHallStructure
          gx={18.0}
          gy={17.8}
          level={townHallLevel}
          status={telemetry.system_status}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-disthub',
    depth: 15.2 + 15.2 + 2.2,
    node: (
      <g
        {...interactiveProps({
          id: 'town-hall',
          title: 'Main Water Distribution Hub',
          subtitle: 'Inner-core manifold & pressure-free flow splitter',
          reading: `Total Monitored: ${telemetry.total_monitored_volume.toFixed(1)} L`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <DistributionHubStructure gx={15.2} gy={15.2} status={telemetry.system_status} />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-isolation',
    depth: 15.2 + 21.0 + 2.2,
    node: (
      <g
        {...interactiveProps({
          id: 'defense-tower',
          title: 'Emergency Isolation Tower (12V NC Solenoid)',
          subtitle: 'Commanded vs Physical State (NOT VERIFIED)',
          reading: `Command: ${telemetry.valve_command}`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <IsolationTowerStructure
          gx={15.2}
          gy={21.0}
          valveCommand={telemetry.valve_command}
          sensorFault={isSensorFault}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-watchtower-core',
    depth: 22.3 + 15.4 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'watchtower',
          title: 'Flow Watchtower (Inner Core)',
          subtitle: 'Continuous ΔQ = Q_in − Q_out lookout',
          reading:
            telemetry.system_status === 'SENSOR_FAULT'
              ? 'Detection confidence reduced'
              : `Imbalance: ${telemetry.flow_difference.toFixed(2)} L/min`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <WatchtowerStructure
          gx={22.3}
          gy={15.4}
          status={telemetry.system_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-anomaly-core',
    depth: 22.4 + 21.8 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'watchtower',
          title: 'Anomaly Detection Tower',
          subtitle: 'Threshold & persistence analyzer',
          reading: `System: ${telemetry.system_status.replace(/_/g, ' ')}`,
          compartment: { gx: 14.5, gy: 14.5, dx: 10.5, dy: 10.5 },
        })}
      >
        <AnomalyTowerStructure
          gx={22.4}
          gy={21.8}
          status={telemetry.system_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  // 3. NW Compartment — Zone A Kitchen Keep & Sensor Defense Tower
  depthItems.push({
    key: 'b-zone-a',
    depth: 8.8 + 10.2 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone A — Kitchen Keep (Prototype Span)',
          subtitle: 'Monitored by physical ESP32-WROOM sensor pair',
          reading: `Status: ${telemetry.system_status.replace(/_/g, ' ')}`,
          compartment: { gx: 7.6, gy: 8.6, dx: 6.4, dy: 6.2 },
        })}
      >
        <DistrictPavilionStructure
          gx={8.8}
          gy={10.2}
          roofColor="#D97706"
          wallColor="#F5E6C4"
          highlightColor={isBurst ? '#EF4444' : isLeak ? '#F59E0B' : null}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-sensor-nw',
    depth: 11.6 + 12.4 + 1.6,
    node: (
      <g
        {...interactiveProps({
          id: 'water-collector',
          title: 'Inlet Sensor Defense Tower',
          subtitle: 'Protects Zone A Kitchen Keep intake',
          reading: `Inlet YF-S201: ${telemetry.sensor_inlet_status}`,
          compartment: { gx: 7.6, gy: 8.6, dx: 6.4, dy: 6.2 },
        })}
      >
        <SensorDefenseTowerStructure
          gx={11.6}
          gy={12.4}
          sensorStatus={telemetry.sensor_inlet_status}
        />
      </g>
    ),
  });

  // 4. NE Compartment — Telemetry & Comms Wing
  depthItems.push({
    key: 'b-anomaly-ne',
    depth: 18.6 + 8.5 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'watchtower',
          title: 'North-East Anomaly Spire',
          subtitle: 'Secondary pipeline balance sentinel',
          reading: `Status: ${telemetry.system_status.replace(/_/g, ' ')}`,
          compartment: { gx: 17.2, gy: 6.6, dx: 4.8, dy: 7.2 },
        })}
      >
        <AnomalyTowerStructure
          gx={18.6}
          gy={8.5}
          status={telemetry.system_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-comm-ne',
    depth: 25.0 + 9.2 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'town-hall',
          title: 'Communication & MQTT Spire',
          subtitle: 'ESP32 Wi-Fi / MQTT uplink monitor',
          reading: isCommLoss ? 'LINK LOST (Local Guard Active)' : 'Telemetry Active',
          compartment: { gx: 22.5, gy: 6.6, dx: 6.5, dy: 7.4 },
        })}
      >
        <CommTowerStructure gx={25.0} gy={9.2} commLost={isCommLoss} />
      </g>
    ),
  });

  // 5. West Compartment — Water Storage & Intake Bastion
  depthItems.push({
    key: 'b-storage-w',
    depth: 10.6 + 19.2 + 2.5,
    node: (
      <g
        {...interactiveProps({
          id: 'water-storage',
          title: 'Main Water Storage Reservoir',
          subtitle: 'Monitored cumulative flow volume',
          reading: `${telemetry.total_monitored_volume.toFixed(1)} L Monitored`,
          compartment: { gx: 6.6, gy: 16.0, dx: 7.4, dy: 8.0 },
        })}
      >
        <WaterStorageStructure
          gx={10.6}
          gy={19.2}
          volumeLitres={telemetry.total_monitored_volume}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-sensor-w',
    depth: 7.4 + 16.8 + 1.6,
    node: (
      <g
        {...interactiveProps({
          id: 'defense-tower',
          title: 'Western Intake Bastion',
          subtitle: 'Monitors intake gate & upstream sensor',
          reading: `Valve: ${telemetry.valve_command}`,
          compartment: { gx: 6.6, gy: 16.0, dx: 7.4, dy: 8.0 },
        })}
      >
        <SensorDefenseTowerStructure
          gx={7.4}
          gy={16.8}
          sensorStatus={telemetry.sensor_inlet_status}
        />
      </g>
    ),
  });

  // 6. SW Compartment — Zone B Bathhouse District [SIMULATED]
  depthItems.push({
    key: 'b-zone-b',
    depth: 10.4 + 27.0 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone B — Bathhouse District [SIMULATED]',
          subtitle: 'Simulated multi-zone branch (not physically metered)',
          reading: 'Simulated: 6.4 / 6.3 L/min',
          compartment: { gx: 8.6, gy: 24.6, dx: 7.2, dy: 7.2 },
        })}
      >
        <DistrictPavilionStructure gx={10.4} gy={27.0} roofColor="#0284C7" wallColor="#E2E8F0" />
      </g>
    ),
  });

  // 7. SE & East Compartments — Zones C & D + Builder's Workshop + Distribution Station
  depthItems.push({
    key: 'b-zone-c',
    depth: 27.2 + 16.2 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone C — Terrace Aqueduct [SIMULATED]',
          subtitle: 'Simulated overhead branch (not physically metered)',
          reading: 'Simulated: 4.2 / 4.2 L/min',
          compartment: { gx: 25.6, gy: 14.8, dx: 5.2, dy: 9.0 },
        })}
      >
        <DistrictPavilionStructure gx={27.2} gy={16.2} roofColor="#0D9488" wallColor="#F5E6C4" />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-sensor-e',
    depth: 28.0 + 20.4 + 1.6,
    node: (
      <g
        {...interactiveProps({
          id: 'distribution-collector',
          title: 'Eastern Outlet Guard Tower',
          subtitle: 'Guards downstream distribution flow',
          reading: `Outlet YF-S201: ${telemetry.sensor_outlet_status}`,
          compartment: { gx: 25.6, gy: 14.8, dx: 5.2, dy: 9.0 },
        })}
      >
        <SensorDefenseTowerStructure
          gx={28.0}
          gy={20.4}
          sensorStatus={telemetry.sensor_outlet_status}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-workshop',
    depth: 19.6 + 27.6 + 2.4,
    node: (
      <g
        {...interactiveProps({
          id: 'builder-hut',
          title: "Builder's Workshop",
          subtitle: 'Hardware maintenance, calibration & repair bay',
          reading: 'Click to open diagnostics & repair log',
          compartment: { gx: 16.6, gy: 25.6, dx: 7.2, dy: 5.2 },
        })}
      >
        <BuilderWorkshopStructure gx={19.6} gy={27.6} reducedMotion={reducedMotion} />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-zone-d',
    depth: 25.0 + 26.6 + 2.0,
    node: (
      <g
        {...interactiveProps({
          id: 'pipeline-zones',
          title: 'Zone D — Utility Mill [SIMULATED]',
          subtitle: 'Simulated utility branch (not physically metered)',
          reading: 'Simulated: 0.0 / 0.0 L/min',
          compartment: { gx: 24.4, gy: 24.6, dx: 3.6, dy: 6.2 },
        })}
      >
        <DistrictPavilionStructure gx={25.0} gy={26.6} roofColor="#475569" wallColor="#CBD5E1" />
      </g>
    ),
  });

  // 8. Outer Flank Resource Stations (Inlet Water Collector & Outlet Distribution Collector)
  depthItems.push({
    key: 'b-inlet-collector',
    depth: 2.6 + 17.8 + 2.6,
    node: (
      <g
        {...interactiveProps({
          id: 'water-collector',
          title: 'Inlet Water Collector (YF-S201 #1)',
          subtitle: 'Riverside pumping & upstream metering station',
          reading:
            telemetry.sensor_inlet_status === 'DISCONNECTED'
              ? 'UNAVAILABLE (Disconnected)'
              : `${telemetry.inlet_flow.toFixed(2)} L/min • ${telemetry.sensor_inlet_status}`,
        })}
      >
        <WaterCollectorStructure
          gx={2.6}
          gy={17.8}
          flowActive={flowActive}
          sensorStatus={telemetry.sensor_inlet_status}
          reducedMotion={reducedMotion}
        />
      </g>
    ),
  });

  depthItems.push({
    key: 'b-outlet-collector',
    depth: 33.4 + 16.8 + 2.6,
    node: (
      <g
        {...interactiveProps({
          id: 'distribution-collector',
          title: 'Distribution Collector (YF-S201 #2)',
          subtitle: 'Downstream metering & outflow manifold station',
          reading:
            telemetry.sensor_outlet_status === 'DISCONNECTED'
              ? 'UNAVAILABLE (Disconnected)'
              : `${telemetry.outlet_flow.toFixed(2)} L/min • ${telemetry.sensor_outlet_status}`,
        })}
      >
        <DistributionCollectorStructure
          gx={33.4}
          gy={16.8}
          sensorStatus={telemetry.sensor_outlet_status}
        />
      </g>
    ),
  });

  // 9. Perimeter Trees, Bushes, Boulders, Flags & Lanterns (depth-sorted)
  const propsList: { gx: number; gy: number; kind: 'pine' | 'oak' | 'rock' | 'bush' | 'lamp' | 'flag'; scale?: number }[] = [
    { gx: 4.5, gy: 4.0, kind: 'pine', scale: 1.15 },
    { gx: 9.0, gy: 3.0, kind: 'oak', scale: 1.05 },
    { gx: 14.5, gy: 2.5, kind: 'pine', scale: 1.15 },
    { gx: 21.0, gy: 2.5, kind: 'oak', scale: 1.1 },
    { gx: 27.5, gy: 3.2, kind: 'pine', scale: 1.15 },
    { gx: 33.5, gy: 5.5, kind: 'oak', scale: 1.05 },
    { gx: 35.5, gy: 11.0, kind: 'pine', scale: 1.1 },
    { gx: 35.5, gy: 24.5, kind: 'oak', scale: 1.1 },
    { gx: 33.0, gy: 30.0, kind: 'pine', scale: 1.15 },
    { gx: 28.5, gy: 34.0, kind: 'oak', scale: 1.1 },
    { gx: 21.5, gy: 35.0, kind: 'pine', scale: 1.1 },
    { gx: 13.0, gy: 35.0, kind: 'oak', scale: 1.1 },
    { gx: 5.5, gy: 33.0, kind: 'pine', scale: 1.15 },
    { gx: 3.5, gy: 26.5, kind: 'oak', scale: 1.0 },
    { gx: 4.0, gy: 9.0, kind: 'pine', scale: 1.0 },
    { gx: 16.0, gy: 5.2, kind: 'rock' },
    { gx: 31.2, gy: 7.5, kind: 'rock' },
    { gx: 5.2, gy: 24.8, kind: 'rock' },
    { gx: 30.2, gy: 28.0, kind: 'rock' },
    { gx: 15.8, gy: 13.4, kind: 'bush' },
    { gx: 26.2, gy: 13.6, kind: 'bush' },
    { gx: 13.2, gy: 24.4, kind: 'bush' },
    { gx: 27.4, gy: 24.4, kind: 'bush' },
    { gx: 13.6, gy: 18.6, kind: 'lamp' },
    { gx: 25.4, gy: 18.6, kind: 'lamp' },
    { gx: 18.6, gy: 25.6, kind: 'lamp' },
    { gx: 19.6, gy: 13.6, kind: 'flag' },
    { gx: 14.0, gy: 25.4, kind: 'flag' },
  ];

  propsList.forEach((pr, idx) => {
    depthItems.push({
      key: `prop-${idx}`,
      depth: pr.gx + pr.gy,
      node:
        pr.kind === 'pine' ? (
          <PineTreeProp gx={pr.gx} gy={pr.gy} scale={pr.scale} />
        ) : pr.kind === 'oak' ? (
          <OakTreeProp gx={pr.gx} gy={pr.gy} scale={pr.scale} />
        ) : pr.kind === 'rock' ? (
          <BoulderProp gx={pr.gx} gy={pr.gy} />
        ) : pr.kind === 'bush' ? (
          <BushClusterProp gx={pr.gx} gy={pr.gy} />
        ) : pr.kind === 'lamp' ? (
          <LanternProp gx={pr.gx} gy={pr.gy} />
        ) : (
          <BannerFlagProp gx={pr.gx} gy={pr.gy} />
        ),
    });
  });

  depthItems.sort((a, b) => a.depth - b.depth);

  const activeInfo: HoverMeta = hovered || {
    id: 'town-hall',
    title: `Pipeline Kingdom Base (TH ${townHallLevel})`,
    subtitle: `${mode} MODE • Drag to pan, zoom, or click any building/compartment`,
    reading: `Inlet ${
      telemetry.sensor_inlet_status === 'DISCONNECTED'
        ? 'UNAVAIL'
        : `${telemetry.inlet_flow.toFixed(1)} L/m`
    } • Outlet ${
      telemetry.sensor_outlet_status === 'DISCONNECTED'
        ? 'UNAVAIL'
        : `${telemetry.outlet_flow.toFixed(1)} L/m`
    }`,
  };

  return (
    <div className="kingdom-card relative overflow-hidden">
      {/* Compact Map Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#7D5128] bg-gradient-to-r from-[#4E331B] via-[#5E3E22] to-[#4E331B] px-4 py-2 text-[#FBF3DF]">
        <div className="flex flex-wrap items-center gap-2">
          <Compass className="h-4 w-4 text-[#F5C542]" />
          <span className="font-display text-sm font-bold tracking-wide text-[#F5C542]">
            PIPELINE KINGDOM BASE
          </span>
          <span className="hidden items-center gap-1 rounded-full bg-[#2E1C0D] px-2.5 py-0.5 text-[10px] font-medium text-[#EFE0BC] sm:inline-flex">
            <Hand className="h-3 w-3 text-[#F5C542]" /> Drag to pan • Click structures to inspect
          </span>
          {telemetry.simulated && (
            <span className="rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              SIMULATED
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#7D5128] bg-[#2E1C0D] p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            className="rounded p-1 text-[#FBF3DF] hover:bg-[#4E331B]"
            aria-label="Zoom out base"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[42px] text-center font-mono text-[10px] font-bold text-[#F5C542]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))))}
            className="rounded p-1 text-[#FBF3DF] hover:bg-[#4E331B]"
            aria-label="Zoom in base"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            className="rounded p-1 text-[#FBF3DF] hover:bg-[#4E331B]"
            title="Center base"
            aria-label="Center base camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Raid Status Alert Strip */}
      {(isLeak || isBurst || isSensorFault || isCommLoss) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs font-bold ${
            isBurst
              ? 'bg-[#D92D20] text-white'
              : isLeak
              ? 'bg-[#F59E0B] text-[#2A1D12]'
              : 'bg-[#4E331B] text-[#F5C542]'
          }`}
        >
          <span>
            {isBurst
              ? 'RAID IN PROGRESS: Suspected Major Burst in Kitchen Keep (Zone A)! Emergency Isolation Tower issued CLOSE command.'
              : isLeak
              ? `RAID WARNING: Possible Leak in Kitchen Keep (Zone A) — Imbalance ${telemetry.flow_difference.toFixed(
                  2
                )} L/min.`
              : isSensorFault
              ? 'SENSOR FAULT: Collector/sensor unavailable — missing readings are NOT zero flow.'
              : 'COMMUNICATION LOST: Telemetry stale — ESP32 local autonomous defense remains active.'}
          </span>
        </div>
      )}

      {/* Full-Bleed Continuous Meadow Battlefield Viewport */}
      <div
        className="relative h-[64vh] min-h-[500px] max-h-[780px] w-full cursor-grab overflow-hidden bg-[#4C8E32] active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* Contextual Hover HUD Pill */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 max-w-xs rounded-xl border-2 border-[#7D5128] bg-[#FBF3DF]/95 px-3.5 py-2 text-[#2A1D12] shadow-lg backdrop-blur-sm">
          <p className="font-display text-xs font-bold text-[#2A1D12]">{activeInfo.title}</p>
          <p className="text-[10px] text-[#634A32]">{activeInfo.subtitle}</p>
          <p className="mt-0.5 font-mono text-[10px] font-bold text-[#125EAB]">
            {activeInfo.reading}
          </p>
        </div>

        {/* Camera Pan/Zoom Layer */}
        <div
          className="flex h-full w-full items-center justify-center transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <svg
            viewBox="0 0 1900 1040"
            className="h-full w-full max-w-none select-none"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Pipeline Kingdom Town Hall 10 Style Isometric Defensive Base"
          >
            <defs>
              <linearGradient id="riverWaterGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
            </defs>

            {/* Edge-to-Edge Continuous Meadow Turf */}
            <rect x="0" y="0" width="1900" height="1040" fill="#539A32" />

            {/* Natural Isometric Grass Mosaic */}
            {terrainTiles.map((t, idx) => (
              <polygon
                key={idx}
                points={isoDiamond(t.gx, t.gy, 4, 4, 0)}
                fill={t.color}
                opacity="0.7"
              />
            ))}

            {/* Worn Earth / Dirt Foundations inside Compartments */}
            {[
              { gx: 7.4, gy: 8.6, dx: 6.8, dy: 6.4 }, // NW Zone A
              { gx: 17.2, gy: 6.4, dx: 11.8, dy: 7.8 }, // NE Comms
              { gx: 6.4, gy: 15.8, dx: 7.6, dy: 8.2 }, // West Storage
              { gx: 8.4, gy: 24.4, dx: 7.6, dy: 7.6 }, // SW Bathhouse
              { gx: 16.6, gy: 25.4, dx: 11.4, dy: 5.6 }, // SE Workshop & Utility
              { gx: 25.4, gy: 14.8, dx: 5.6, dy: 9.2 }, // East Terrace
            ].map((pad, i) => (
              <polygon
                key={`pad-${i}`}
                points={isoDiamond(pad.gx, pad.gy, pad.dx, pad.dy, 0.2)}
                fill="#9E895C"
                fillOpacity="0.35"
              />
            ))}

            {/* Central Citadel Flagstone Courtyard */}
            <polygon
              points={isoDiamond(14.3, 14.3, 10.9, 10.9, 0.4)}
              fill="#BCAE8E"
              stroke="#7D6C4D"
              strokeWidth="1.5"
            />
            <polygon
              points={isoDiamond(16.0, 16.0, 7.5, 7.5, 0.6)}
              fill="#D4C7A9"
              stroke="#9C8B6C"
              strokeWidth="1.2"
            />

            {/* Western Winding River & Eastern Outflow Canal */}
            <polygon
              points={pts([
                iso(-1, 0, 0),
                iso(2.2, 0, 0),
                iso(2.2, 40, 0),
                iso(-1, 40, 0),
              ])}
              fill="url(#riverWaterGrad)"
              stroke="#1E3A8A"
              strokeWidth="2.5"
            />
            <polygon
              points={pts([
                iso(36.2, 14, 0),
                iso(41, 14, 0),
                iso(41, 21.5, 0),
                iso(36.2, 21.5, 0),
              ])}
              fill="url(#riverWaterGrad)"
              stroke="#1E3A8A"
              strokeWidth="2.5"
            />

            {/* Wooden Bridges & Fences */}
            <polygon
              points={isoDiamond(-0.6, 18.0, 3.0, 2.2, 2.5)}
              fill="#92400E"
              stroke="#451A03"
              strokeWidth="1.8"
            />
            <WoodenFenceProp gx={3.0} gy={14.8} dx={0} dy={2.4} />
            <WoodenFenceProp gx={3.0} gy={21.2} dx={0} dy={2.6} />

            {/* Compartment Hover / Active Highlight */}
            {hovered?.compartment && (
              <polygon
                points={isoDiamond(
                  hovered.compartment.gx,
                  hovered.compartment.gy,
                  hovered.compartment.dx,
                  hovered.compartment.dy,
                  1
                )}
                fill="#F5C542"
                fillOpacity="0.18"
                stroke="#F5C542"
                strokeWidth="2.5"
              />
            )}

            {/* Leak / Burst Ground Warning in Zone A Kitchen Keep */}
            {(isLeak || isBurst) && (
              <polygon
                points={isoDiamond(7.6, 8.6, 6.4, 6.2, 1.5)}
                fill={isBurst ? '#EF4444' : '#F59E0B'}
                fillOpacity="0.26"
                stroke={isBurst ? '#EF4444' : '#F59E0B'}
                strokeWidth="3"
                className={!reducedMotion ? 'animate-pulse' : ''}
              />
            )}

            {/* Integrated Physical Pipeline Network */}
            {renderPhysicalPipe(
              5.4,
              19.4,
              15.2,
              19.4,
              pipeWaterColor,
              isSensorFault && telemetry.sensor_inlet_status !== 'OK',
              true
            )}
            {renderPhysicalPipe(16.6, 19.4, 18.2, 18.2, pipeWaterColor, false, false)}
            {renderPhysicalPipe(
              21.6,
              18.2,
              33.4,
              18.2,
              pipeWaterColor,
              isSensorFault && telemetry.sensor_outlet_status !== 'OK',
              true
            )}
            {/* NW Branch into Zone A Kitchen Keep */}
            {renderPhysicalPipe(16.4, 15.2, 11.2, 12.2, pipeWaterColor, isLeak || isBurst, true)}
            {/* SW Branch to Storage & Zone B */}
            {renderPhysicalPipe(15.2, 22.8, 12.2, 26.8, '#38BDF8', false, false)}
            {/* SE Branch to Workshop & Zone D */}
            {renderPhysicalPipe(21.2, 22.8, 23.2, 27.2, '#38BDF8', false, true)}

            {/* Depth-Sorted Walls, Buildings, Towers & Props */}
            {depthItems.map((item) => (
              <React.Fragment key={item.key}>{item.node}</React.Fragment>
            ))}

            {/* Minimal Diegetic Readout Badges (zero clutter) */}
            {[
              {
                gx: 4.0,
                gy: 17.8,
                elev: 62,
                text:
                  telemetry.sensor_inlet_status === 'DISCONNECTED'
                    ? 'IN: ERR'
                    : `IN ${telemetry.inlet_flow.toFixed(1)} L/m`,
                bg: '#125EAB',
              },
              {
                gx: 34.8,
                gy: 16.8,
                elev: 56,
                text:
                  telemetry.sensor_outlet_status === 'DISCONNECTED'
                    ? 'OUT: ERR'
                    : `OUT ${telemetry.outlet_flow.toFixed(1)} L/m`,
                bg: '#0F766E',
              },
              {
                gx: 20.0,
                gy: 19.8,
                elev: 120,
                text: `TH ${townHallLevel}`,
                bg: '#3B2411',
              },
            ].map((pill, i) => {
              const p = iso(pill.gx, pill.gy, pill.elev);
              return (
                <g key={i} transform={`translate(${p.x}, ${p.y})`} className="pointer-events-none">
                  <rect
                    x="-36"
                    y="-10"
                    width="72"
                    height="19"
                    rx="9.5"
                    fill={pill.bg}
                    stroke="#F5C542"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {pill.text}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
