import React, { useEffect, useRef } from 'react';
import Globe from 'globe.gl';

const cities = [
  { lat: 40.7128, lng: -74.0060, name: 'New York', size: 1.5 },
  { lat: 51.5074, lng: -0.1278, name: 'London', size: 1.5 },
  { lat: 35.6895, lng: 139.6917, name: 'Tokyo', size: 2.0 },
  { lat: 22.3193, lng: 114.1694, name: 'Hong Kong', size: 1.2 },
  { lat: 1.3521, lng: 103.8198, name: 'Singapore', size: 1.2 },
  { lat: -33.8688, lng: 151.2093, name: 'Sydney', size: 1.0 },
  { lat: 48.8566, lng: 2.3522, name: 'Paris', size: 1.2 },
  { lat: 25.2048, lng: 55.2708, name: 'Dubai', size: 1.5 },
  { lat: -23.5505, lng: -46.6333, name: 'São Paulo', size: 1.2 },
  { lat: 34.0522, lng: -118.2437, name: 'Los Angeles', size: 1.2 },
  { lat: 55.7558, lng: 37.6173, name: 'Moscow', size: 1.0 },
  { lat: 19.0760, lng: 72.8777, name: 'Mumbai', size: 1.5 },
  { lat: -34.6037, lng: -58.3816, name: 'Buenos Aires', size: 1.0 },
  { lat: 39.9042, lng: 116.4074, name: 'Beijing', size: 1.8 }
];

const numRoutes = 80;
const routes = [];

for (let i = 0; i < numRoutes; i++) {
  const startCity = cities[Math.floor(Math.random() * cities.length)];
  let endCity = cities[Math.floor(Math.random() * cities.length)];
  
  while (startCity.name === endCity.name) {
    endCity = cities[Math.floor(Math.random() * cities.length)];
  }

  const color1 = Math.random() > 0.5 ? '#00d2ff' : '#3a7bd5';
  const color2 = Math.random() > 0.5 ? '#ff007f' : '#7f00ff';

  routes.push({
    startLat: startCity.lat,
    startLng: startCity.lng,
    endLat: endCity.lat,
    endLng: endCity.lng,
    color: [color1, color2]
  });
}

interface GlobeMapProps {
  height?: string;
  mode?: "Land" | "Water" | "Air";
  shipments?: any[];
}

export default function GlobeMap({ height = "470px", mode = "Land", shipments = [] }: GlobeMapProps) {
  const globeEl = useRef<HTMLDivElement>(null);
  
  // Compute routes from shipments
  const currentRoutes = React.useMemo(() => {
    const activeShipments = shipments.length > 0 ? shipments.filter(s => s.mode === mode) : [];
    if (activeShipments.length > 0) {
      return activeShipments.map(s => {
        let color1, color2;
        if (mode === "Water") {
          color1 = '#0077ff'; color2 = '#00d2ff';
        } else if (mode === "Air") {
          color1 = '#ffffff'; color2 = '#aaaaaa';
        } else {
          color1 = '#00ff88'; color2 = '#22cc44';
        }
        return {
          startLat: s.startLat,
          startLng: s.startLng,
          endLat: s.endLat,
          endLng: s.endLng,
          color: [color1, color2]
        };
      });
    }
    // Fallback to random if no valid shipments
    return routes.map(r => {
      let color1, color2;
      if (mode === "Water") {
        color1 = Math.random() > 0.5 ? '#0077ff' : '#00d2ff';
        color2 = Math.random() > 0.5 ? '#0055aa' : '#00aaff';
      } else if (mode === "Air") {
        color1 = Math.random() > 0.5 ? '#ffffff' : '#dddddd';
        color2 = Math.random() > 0.5 ? '#aaaaaa' : '#eeeeee';
      } else {
        color1 = Math.random() > 0.5 ? '#00ff88' : '#22cc44';
        color2 = Math.random() > 0.5 ? '#00aa55' : '#119933';
      }
      return { ...r, color: [color1, color2] };
    });
  }, [mode, shipments]);

  const currentCheckpoints = React.useMemo(() => {
    const activeShipments = shipments.length > 0 ? shipments.filter(s => s.mode === mode) : [];
    if (activeShipments.length > 0) {
      const pts: any[] = [];
      activeShipments.forEach(s => {
        if (s.checkpoints) {
          s.checkpoints.forEach((cp: any) => {
            pts.push({ lat: cp.lat, lng: cp.lng, name: cp.location, size: 1.5 });
          });
        }
      });
      return pts;
    }
    return cities;
  }, [mode, shipments]);

  useEffect(() => {
    if (!globeEl.current) return;

    // Determine point color based on mode
    const pointColor = mode === "Water" ? '#00d2ff' : mode === "Air" ? '#ffffff' : '#00ff88';

    const myGlobe = Globe()(globeEl.current)
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-dark.jpg')
      .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png')
      .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png')
      .backgroundColor('rgba(0,0,0,0)')
      .pointsData(currentCheckpoints)
      .pointLat('lat')
      .pointLng('lng')
      .pointColor(() => pointColor)
      .pointAltitude(0.01)
      .pointRadius('size')
      .pointsMerge(true)
      .arcsData(currentRoutes)
      .arcStartLat('startLat')
      .arcStartLng('startLng')
      .arcEndLat('endLat')
      .arcEndLng('endLng')
      .arcColor('color')
      .arcDashLength(0.4)
      .arcDashGap(0.2)
      .arcDashInitialGap(() => Math.random())
      .arcDashAnimateTime(2000)
      .arcStroke(0.5);

    myGlobe.controls().autoRotate = true;
    myGlobe.controls().autoRotateSpeed = 0.5;
    
    myGlobe.pointOfView({ altitude: 2.8 });

    const handleResize = () => {
      if (globeEl.current) {
        myGlobe.width(globeEl.current.offsetWidth);
        myGlobe.height(globeEl.current.offsetHeight);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (globeEl.current) {
        globeEl.current.innerHTML = '';
      }
    };
  }, [mode, currentRoutes, currentCheckpoints]);

  return (
    <div 
      className={`${height.startsWith('h-') ? height : ''} relative overflow-hidden rounded-3xl w-full flex items-center justify-center`}
      style={!height.startsWith('h-') ? { height } : undefined}
    >
      <div ref={globeEl} className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
