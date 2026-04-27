import { useMemo, useState } from "react";
import GlobeMap from "../components/GlobeMap";
import ShapeGrid from "../components/ShapeGrid";
import BorderGlow from "../components/BorderGlow";
import {
  Activity,
  AlertTriangle,
  Ambulance,
  Bot,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CloudRain,
  Compass,
  DollarSign,
  Gauge,
  Headphones,
  MapPin,
  Maximize,
  Menu,
  Plane,
  Radar,
  Route,
  ShieldCheck,
  Ship,
  Siren,
  Sparkles,
  TimerReset,
  TrafficCone,
  Truck,
  Wrench,
  X,
  Zap,
} from "lucide-react";

type Page = "Dashboard" | "Live Tracking" | "Route Optimization" | "Simulation" | "Helpline" | "Booking";
type Mode = "Land" | "Water" | "Air";
type Risk = "High" | "Medium" | "Safe";

const pages: Page[] = ["Dashboard", "Live Tracking", "Route Optimization", "Simulation", "Helpline", "Booking"];
const modes: { label: Mode; icon: typeof Truck }[] = [
  { label: "Land", icon: Truck },
  { label: "Water", icon: Ship },
  { label: "Air", icon: Plane },
];

const shipments = [
  { 
    id: "FS-1048", name: "Pharma cold-chain", from: "Mumbai", to: "Bengaluru", location: "Pune corridor", eta: "4h 25m", risk: "High" as Risk, mode: "Land" as Mode, x: 28, y: 52,
    startLat: 19.0760, startLng: 72.8777, endLat: 12.9716, endLng: 77.5946,
    delayDays: 1, shippingCostUsd: 840, scheduledLeadTimeDays: 4,
    checkpoints: [
      { location: "Mumbai Depot", lat: 19.0760, lng: 72.8777, status: "cleared", time: "10:00 AM" },
      { location: "Pune Checkpost", lat: 18.5204, lng: 73.8567, status: "cleared", time: "02:30 PM" },
      { location: "Belagavi Transit", lat: 15.8497, lng: 74.4977, status: "pending", time: "ETA 08:00 PM" },
      { location: "Bengaluru Hub", lat: 12.9716, lng: 77.5946, status: "pending", time: "ETA Tomorrow 06:00 AM" }
    ]
  },
  { 
    id: "FS-2187", name: "Retail priority", from: "Shanghai", to: "Singapore", location: "South China Sea", eta: "18h 10m", risk: "Safe" as Risk, mode: "Water" as Mode, x: 64, y: 44,
    startLat: 31.2304, startLng: 121.4737, endLat: 1.3521, endLng: 103.8198,
    delayDays: 0, shippingCostUsd: 12450, scheduledLeadTimeDays: 12,
    checkpoints: [
      { location: "Port of Shanghai", lat: 31.2304, lng: 121.4737, status: "cleared", time: "Oct 12" },
      { location: "Taiwan Strait", lat: 24.5, lng: 119.5, status: "cleared", time: "Oct 14" },
      { location: "South China Sea", lat: 12.0, lng: 113.0, status: "in-transit", time: "Current" },
      { location: "Port of Singapore", lat: 1.3521, lng: 103.8198, status: "pending", time: "ETA Oct 18" }
    ]
  },
  { 
    id: "FS-3301", name: "Aerospace parts", from: "Dubai", to: "Frankfurt", location: "Balkan air lane", eta: "6h 40m", risk: "Medium" as Risk, mode: "Air" as Mode, x: 48, y: 31,
    startLat: 25.2048, startLng: 55.2708, endLat: 50.1109, endLng: 8.6821,
    delayDays: 2, shippingCostUsd: 32800, scheduledLeadTimeDays: 3,
    checkpoints: [
      { location: "Dubai Intl (DXB)", lat: 25.2048, lng: 55.2708, status: "cleared", time: "04:00 AM" },
      { location: "Ankara Airspace", lat: 39.9334, lng: 32.8597, status: "cleared", time: "07:15 AM" },
      { location: "Balkan Air Lane", lat: 43.8563, lng: 18.4131, status: "in-transit", time: "Current" },
      { location: "Frankfurt (FRA)", lat: 50.1109, lng: 8.6821, status: "pending", time: "ETA 10:40 AM" }
    ]
  },
  { 
    id: "FS-4620", name: "Automotive line", from: "Detroit", to: "Monterrey", location: "Texas gateway", eta: "9h 05m", risk: "Safe" as Risk, mode: "Land" as Mode, x: 18, y: 38,
    startLat: 42.3314, startLng: -83.0458, endLat: 25.6866, endLng: -100.3161,
    delayDays: 0, shippingCostUsd: 2150, scheduledLeadTimeDays: 7,
    checkpoints: [
      { location: "Detroit Assembly", lat: 42.3314, lng: -83.0458, status: "cleared", time: "Monday" },
      { location: "St. Louis Hub", lat: 38.6270, lng: -90.1994, status: "cleared", time: "Tuesday" },
      { location: "Texas Gateway", lat: 31.9686, lng: -99.9018, status: "in-transit", time: "Current" },
      { location: "Monterrey Plant", lat: 25.6866, lng: -100.3161, status: "pending", time: "ETA Thursday" }
    ]
  },
];

const alerts = [
  { icon: CloudRain, text: "Heavy rain detected → High delay risk", risk: "High" as Risk, detail: "Weather volatility is 82% above baseline on corridor A7." },
  { icon: TrafficCone, text: "Traffic congestion → Medium risk", risk: "Medium" as Risk, detail: "Port approach speed is 31% slower than historical average." },
  { icon: CheckCircle2, text: "Cold-chain route stable → Safe", risk: "Safe" as Risk, detail: "Temperature and customs checkpoints are within tolerance." },
];

const routes = [
  { title: "Fastest Route", icon: Zap, time: "11h 40m", cost: "$8,420", risk: "Medium" as Risk, recommended: false, note: "Priority lanes and air hop" },
  { title: "Cheapest Route", icon: DollarSign, time: "18h 15m", cost: "$5,980", risk: "High" as Risk, recommended: false, note: "Higher weather exposure" },
  { title: "Safest Route", icon: ShieldCheck, time: "13h 20m", cost: "$7,140", risk: "Safe" as Risk, recommended: true, note: "AI recommended fallback" },
];

const helpers = [
  { title: "Hospital", icon: Ambulance, name: "Apex Emergency Care", distance: "3.8 km", contact: "+1 555 0174" },
  { title: "Police", icon: Siren, name: "Central Highway Patrol", distance: "6.1 km", contact: "+1 555 0122" },
  { title: "Mechanic", icon: Wrench, name: "Rapid Fleet Repair", distance: "2.4 km", contact: "+1 555 0199" },
  { title: "Highway Assistance", icon: Car, name: "RouteGuard Assist", distance: "8.6 km", contact: "+1 555 0148" },
];

const riskStyles: Record<Risk, string> = {
  High: "text-risk-high bg-risk-high/10 border-risk-high/35",
  Medium: "text-risk-medium bg-risk-medium/10 border-risk-medium/35",
  Safe: "text-risk-safe bg-risk-safe/10 border-risk-safe/35",
};

const themeColors = {
  Land: { border: "rgba(0, 255, 128, 0.15)", hover: "rgba(0, 255, 128, 0.12)", glow: "142 70 50", borderColors: ["#22c55e", "#16a34a", "#4ade80"] },
  Water: { border: "rgba(0, 119, 255, 0.15)", hover: "rgba(0, 119, 255, 0.12)", glow: "210 100 50", borderColors: ["#3b82f6", "#2563eb", "#60a5fa"] },
  Air: { border: "rgba(255, 255, 255, 0.12)", hover: "rgba(255, 255, 255, 0.1)", glow: "0 0 90", borderColors: ["#ffffff", "#e5e5e5", "#d4d4d4"] }
};

function AppShell() {
  const [activePage, setActivePage] = useState<Page>("Dashboard");
  const [mode, setMode] = useState<Mode>("Land");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState(shipments[0]);
  const [explainOpen, setExplainOpen] = useState(false);
  const [helper, setHelper] = useState<(typeof helpers)[number] | null>(null);
  const [bookingDone, setBookingDone] = useState(false);

  const themeClass = mode === "Water" ? "theme-water" : mode === "Air" ? "theme-air" : "theme-land";
  


  const filteredShipments = useMemo(() => shipments.filter((shipment) => shipment.mode === mode || activePage !== "Live Tracking"), [activePage, mode]);

  const goTo = (page: Page) => {
    setActivePage(page);
    setMobileOpen(false);
    setExplainOpen(false);
  };

  return (
    <div className={`min-h-screen bg-background font-body text-foreground transition-colors duration-500 ${themeClass}`}>
      {/* Background Layers */}
      <div className="fixed inset-0 z-0 bg-app" />
      <div className="fixed inset-0 z-10 opacity-60">
        <ShapeGrid 
          speed={0.5} 
          squareSize={40}
          direction="diagonal"
          borderColor={themeColors[mode].border}
          hoverFillColor={themeColors[mode].hover}
          shape="square"
          hoverTrailAmount={5}
        />
      </div>

      {/* Content Layer */}
      <div className="relative z-20 min-h-screen overflow-x-hidden">
        <div className="pointer-events-none fixed inset-x-0 top-0 h-24 bg-gradient-to-b from-background to-transparent z-30" />
        <TopNav activePage={activePage} mode={mode} setMode={setMode} goTo={goTo} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <div className="mx-auto flex w-full max-w-[1540px] gap-5 px-4 pb-8 pt-24 sm:px-6 lg:px-8">
        <aside className="glass-panel sticky top-24 hidden h-[calc(100vh-7rem)] w-20 shrink-0 rounded-2xl p-3 xl:block">
          <div className="flex h-full flex-col items-center justify-between">
            <div className="space-y-3">
              {pages.map((page) => (
                <button
                  key={page}
                  onClick={() => goTo(page)}
                  className={`group grid h-12 w-12 place-items-center rounded-xl transition-all duration-300 hover:bg-primary/15 hover:text-primary ${activePage === page ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground"}`}
                  aria-label={page}
                >
                  {pageIcon(page)}
                </button>
              ))}
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <Bot className="h-5 w-5" />
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1 animate-fade-up">
          <Header activePage={activePage} mode={mode} />
          {activePage === "Dashboard" && <Dashboard goTo={goTo} explainOpen={explainOpen} setExplainOpen={setExplainOpen} mode={mode} />}
          {activePage === "Live Tracking" && <LiveTracking shipments={filteredShipments.length ? filteredShipments : shipments} selectedShipment={selectedShipment} setSelectedShipment={setSelectedShipment} mode={mode} />}
          {activePage === "Route Optimization" && <RouteOptimization mode={mode} />}
          {activePage === "Simulation" && <Simulation mode={mode} />}
          {activePage === "Helpline" && <Helpline setHelper={setHelper} mode={mode} />}
          {activePage === "Booking" && <Booking bookingDone={bookingDone} setBookingDone={setBookingDone} mode={mode} />}
        </section>
      </div>
      {helper && <HelperModal helper={helper} onClose={() => setHelper(null)} />}
      </div>
    </div>
  );
}

function TopNav({ activePage, mode, setMode, goTo, mobileOpen, setMobileOpen }: { activePage: Page; mode: Mode; setMode: (mode: Mode) => void; goTo: (page: Page) => void; mobileOpen: boolean; setMobileOpen: (open: boolean) => void }) {
  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/72 backdrop-blur-2xl">
      <div className="mx-auto flex h-18 max-w-[1540px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button onClick={() => goTo("Dashboard")} className="flex items-center gap-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-hero text-primary-foreground shadow-glow">
            <Radar className="h-6 w-6" />
          </span>
          <span className="text-left">
            <span className="block font-display text-lg font-bold tracking-normal">FlowSense AI</span>
            <span className="hidden text-xs text-muted-foreground sm:block">Smart Supply Chain Optimization</span>
          </span>
        </button>

        <div className="hidden items-center gap-1 lg:flex">
          {pages.map((page) => (
            <button key={page} onClick={() => goTo(page)} className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 hover:bg-primary/10 hover:text-primary ${activePage === page ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>
              {page}
            </button>
          ))}
        </div>

        <div className="hidden rounded-full border border-border bg-muted/40 p-1 md:flex">
          {modes.map(({ label, icon: Icon }) => (
            <button key={label} onClick={() => setMode(label)} className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm transition-all duration-300 ${mode === label ? "bg-hero text-primary-foreground shadow-glow" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <button className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-muted/40 lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {mobileOpen && (
        <div className="border-t border-border bg-background/95 p-4 backdrop-blur-xl lg:hidden">
          <div className="grid gap-2 sm:grid-cols-2">
            {pages.map((page) => (
              <button key={page} onClick={() => goTo(page)} className={`rounded-xl px-4 py-3 text-left text-sm font-medium ${activePage === page ? "bg-primary/15 text-primary" : "bg-muted/30 text-muted-foreground"}`}>{page}</button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {modes.map(({ label, icon: Icon }) => (
              <button key={label} onClick={() => setMode(label)} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm ${mode === label ? "bg-hero text-primary-foreground" : "bg-muted/30 text-muted-foreground"}`}><Icon className="h-4 w-4" />{label}</button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

function Header({ activePage, mode }: { activePage: Page; mode: Mode }) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" /> AI Logistics Control Center · {mode} Mode
        </div>
        <h1 className="font-display text-3xl font-bold tracking-normal sm:text-5xl">{activePage === "Dashboard" ? "Global Operations Dashboard" : activePage}</h1>
      </div>
      <div className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-muted-foreground">
        <Activity className="h-5 w-5 text-primary" /> Live telemetry syncing · 99.98% uptime
      </div>
    </header>
  );
}

function Dashboard({ goTo, explainOpen, setExplainOpen, mode }: { goTo: (page: Page) => void; explainOpen: boolean; setExplainOpen: (open: boolean) => void; mode: Mode }) {
  const [globeMaximized, setGlobeMaximized] = useState(false);

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard icon={Truck} label="Active Shipments" value="1,284" trend="+12.4% vs yesterday" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
        <MetricCard icon={TimerReset} label="Delayed Shipments" value="37" trend="AI mitigation active" tone="warning" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
        <MetricCard icon={AlertTriangle} label="AI Risk Alerts" value="18" trend="6 high priority" tone="danger" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.8fr]">
        <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
          <div className="glass-panel rounded-3xl p-4 sm:p-6 h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Real-time Shipment Intelligence Map</h2>
              <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs text-primary">Live</span>
            </div>
            <div className="flex justify-center">
              <div className="relative group w-[700px] h-[450px]">
                <GlobeMap height="h-[450px]" mode={mode} shipments={shipments} />
                <button onClick={() => setGlobeMaximized(true)} className="absolute bottom-4 right-4 z-20 grid h-10 w-10 place-items-center rounded-xl border border-border bg-background/50 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/80" title="Maximize Map">
                  <Maximize className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="mt-8 border-t border-border/60 pt-6">
              <RouteDetails shipments={shipments} mode={mode} />
            </div>
          </div>
        </BorderGlow>
        <div className="grid gap-5">
          <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
            <div className="glass-panel rounded-3xl p-5 h-full">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><Bot className="h-5 w-5 text-primary" /> AI Alerts</h2>
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div key={alert.text} className={`rounded-2xl border p-4 ${riskStyles[alert.risk]}`}>
                    <div className="flex items-start gap-3">
                      <alert.icon className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">{alert.text}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{alert.detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => setExplainOpen(!explainOpen)} className="mt-4 flex w-full items-center justify-between rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3 font-semibold text-primary transition hover:bg-primary/15">
                Why this alert? <ChevronRight className={`h-4 w-4 transition ${explainOpen ? "rotate-90" : ""}`} />
              </button>
              {explainOpen && <ExplainablePanel />}
            </div>
          </BorderGlow>
          <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
            <div className="glass-panel rounded-3xl p-5 h-full">
              <h2 className="mb-4 text-xl font-semibold">Quick Actions</h2>
              <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                <ActionButton icon={Route} label="Optimize Route" onClick={() => goTo("Route Optimization")} />
                <ActionButton icon={Gauge} label="Run Simulation" onClick={() => goTo("Simulation")} />
                <ActionButton icon={MapPin} label="Track Shipment" onClick={() => goTo("Live Tracking")} />
              </div>
            </div>
          </BorderGlow>
        </div>
      </div>
      {globeMaximized && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background/95 p-4 backdrop-blur-xl animate-fade-in">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold font-display">Real-time Shipment Intelligence Map</h2>
            <button onClick={() => setGlobeMaximized(false)} className="grid h-10 w-10 place-items-center rounded-xl bg-muted/40 transition hover:bg-muted/60">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 min-h-0 w-full relative">
            <GlobeMap height="100%" mode={mode} shipments={shipments} />
          </div>
        </div>
      )}
    </div>
  );
}

function LiveTracking({ shipments, selectedShipment, setSelectedShipment, mode }: { shipments: typeof shipments; selectedShipment: (typeof shipments)[number]; setSelectedShipment: (shipment: (typeof shipments)[number]) => void; mode: Mode }) {
  const [globeMaximized, setGlobeMaximized] = useState(false);

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
        <aside className="glass-panel rounded-3xl p-4 h-full">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Shipment List</h2>
            <span className="text-sm text-muted-foreground">{mode}</span>
          </div>
          <div className="space-y-3">
            {shipments.map((shipment) => (
              <button key={shipment.id} onClick={() => setSelectedShipment(shipment)} className={`w-full rounded-2xl border p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 ${selectedShipment.id === shipment.id ? "border-primary/45 bg-primary/10" : "border-border bg-muted/20"}`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{shipment.id}</p>
                    <p className="text-sm text-muted-foreground">{shipment.name}</p>
                  </div>
                  <RiskBadge risk={shipment.risk} />
                </div>
              </button>
            ))}
          </div>
        </aside>
      </BorderGlow>
      <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
        <div className="glass-panel rounded-3xl p-4 sm:p-6 h-full">
        <div className="flex justify-center">
          <div className="relative group w-[700px] h-[450px]">
            <GlobeMap height="h-[450px]" mode={mode} shipments={shipments} />
            <button onClick={() => setGlobeMaximized(true)} className="absolute bottom-4 right-4 z-20 grid h-10 w-10 place-items-center rounded-xl border border-border bg-background/50 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/80" title="Maximize Map">
              <Maximize className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          <Info label="Route" value={`${selectedShipment.from} → ${selectedShipment.to}`} />
          <Info label="Location" value={selectedShipment.location} />
          <Info label="ETA" value={selectedShipment.eta} />
          <Info label="Delay Days" value={`${selectedShipment.delayDays} d`} />
            <Info label="Shipping Cost" value={`$${selectedShipment.shippingCostUsd.toLocaleString()}`} />
            <Info label="Lead Time" value={`${selectedShipment.scheduledLeadTimeDays} d`} />
          </div>
        </div>
      </BorderGlow>
      {globeMaximized && (
          <div className="fixed inset-0 z-[100] flex flex-col bg-background/95 p-4 backdrop-blur-xl animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold font-display">Live Tracking Map</h2>
              <button onClick={() => setGlobeMaximized(false)} className="grid h-10 w-10 place-items-center rounded-xl bg-muted/40 transition hover:bg-muted/60">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 w-full relative">
              <GlobeMap height="100%" mode={mode} shipments={shipments} />
            </div>
          </div>
        )}
      </div>
  );
}

function RouteOptimization({ mode }: { mode: Mode }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[0.8fr_1.4fr]">
      <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
        <div className="glass-panel rounded-3xl p-5 h-full">
          <h2 className="mb-5 text-xl font-semibold">Optimization Inputs</h2>
          <div className="space-y-4">
            <Field label="Source" value="Mumbai Distribution Hub" />
            <Field label="Destination" value="Bengaluru Fulfillment Center" />
            <Field label="Transport mode" value={mode} />
            <button className="w-full rounded-2xl bg-hero px-5 py-4 font-bold text-primary-foreground shadow-glow transition hover:scale-[1.01]">Generate AI Routes</button>
          </div>
        </div>
      </BorderGlow>
      <div className="grid gap-4 md:grid-cols-3">
        {routes.map((route) => (
          <BorderGlow key={route.title} glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
            <div className={`glass-panel relative overflow-hidden rounded-3xl p-5 transition hover:-translate-y-1 h-full ${route.recommended ? "ring-2 ring-primary shadow-glow" : ""}`}>
              {route.recommended && <div className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Recommended</div>}
              <route.icon className="mb-6 h-8 w-8 text-primary" />
              <h3 className="text-xl font-bold">{route.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{route.note}</p>
              <div className="mt-6 space-y-3">
                <Info label="Estimated time" value={route.time} />
                <Info label="Cost" value={route.cost} />
                <RiskBadge risk={route.risk} />
              </div>
            </div>
          </BorderGlow>
        ))}
      </div>
    </div>
  );
}

function Simulation({ mode }: { mode: Mode }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[0.85fr_1.35fr]">
      <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
        <div className="glass-panel rounded-3xl p-5 h-full">
          <h2 className="mb-5 text-xl font-semibold">Simulation Control</h2>
          <div className="space-y-4">
            <Field label="Shipment / Route" value="FS-1048 · Mumbai → Bengaluru" />
            <Field label="Stress scenario" value="Monsoon + traffic congestion" />
            <button className="w-full rounded-2xl bg-hero px-5 py-4 font-bold text-primary-foreground shadow-glow transition hover:scale-[1.01]">Run Simulation</button>
          </div>
        </div>
      </BorderGlow>
      <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
        <div className="glass-panel rounded-3xl p-5 h-full">
          <h2 className="mb-5 text-xl font-semibold">Predicted Outcome</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <MetricCard icon={Clock3} label="Predicted Delay" value="+3h" trend="if current route remains" tone="danger" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
            <MetricCard icon={DollarSign} label="Cost Increase" value="+$1.2k" trend="fuel + holding fees" tone="warning" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
            <MetricCard icon={Compass} label="Alternative" value="NH-48B" trend="reduces risk by 41%" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Comparison title="Before" percent={72} risk="High" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
            <Comparison title="After" percent={31} risk="Safe" glowColor={themeColors[mode].glow} borderColors={themeColors[mode].borderColors} />
          </div>
        </div>
      </BorderGlow>
    </div>
  );
}

function Helpline({ setHelper, mode }: { setHelper: (helper: (typeof helpers)[number]) => void; mode: Mode }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {helpers.map((helper) => (
        <BorderGlow key={helper.title} glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={24}>
          <button onClick={() => setHelper(helper)} className="glass-panel group rounded-3xl p-6 text-left transition duration-300 hover:-translate-y-1 hover:shadow-glow h-full w-full">
            <div className="mb-8 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><helper.icon className="h-7 w-7" /></div>
            <h2 className="text-2xl font-bold">{helper.title}</h2>
            <p className="mt-2 text-muted-foreground">Nearest verified response partner</p>
          </button>
        </BorderGlow>
      ))}
    </div>
  );
}

function Booking({ bookingDone, setBookingDone, mode }: { bookingDone: boolean; setBookingDone: (done: boolean) => void; mode: Mode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <BorderGlow glowColor={themeColors[mode].glow} colors={themeColors[mode].borderColors} borderRadius={28}>
        <div className="glass-panel rounded-3xl p-5 sm:p-7">
          <h2 className="mb-5 text-2xl font-bold">Book a Smart Shipment</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" value="Priya Logistics Ops" editable />
            <Field label="Load type" value="Temperature-sensitive pharma" editable />
            <Field label="Pickup location" value="Mumbai Distribution Hub" editable />
            <Field label="Drop location" value="Bengaluru Fulfillment Center" editable />
          </div>
          <button onClick={() => setBookingDone(true)} className="mt-5 w-full rounded-2xl bg-hero px-5 py-4 font-bold text-primary-foreground shadow-glow transition hover:scale-[1.01]">Submit Booking</button>
          {bookingDone && <div className="mt-4 rounded-2xl border border-risk-safe/30 bg-risk-safe/10 p-4 text-risk-safe">Booking confirmed. AI route planning has started for this shipment.</div>}
        </div>
      </BorderGlow>
    </div>
  );
}

function MapCanvas({ height, selectedId, showPaths }: { height: string; selectedId?: string; showPaths?: boolean }) {
  return (
    <div className={`${height} relative overflow-hidden rounded-3xl border border-border bg-muted/20`}>
      <div className="absolute inset-0 opacity-80 holo-grid" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.12),transparent_45%)]" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {showPaths && (
          <>
            <path d="M12 62 C28 38, 42 70, 66 42 S84 30, 92 52" fill="none" stroke="hsl(var(--primary) / 0.55)" strokeWidth="0.65" strokeDasharray="7 5" className="animate-route-flow" />
            <path d="M18 38 C36 18, 55 28, 75 64" fill="none" stroke="hsl(var(--secondary) / 0.45)" strokeWidth="0.55" strokeDasharray="6 6" className="animate-route-flow" />
          </>
        )}
      </svg>
      <div className="absolute inset-x-0 top-0 h-20 animate-scan bg-gradient-to-r from-transparent via-primary/10 to-transparent" />
      {shipments.map((shipment, index) => (
        <div key={shipment.id} className="absolute animate-float" style={{ left: `${shipment.x}%`, top: `${shipment.y}%`, animationDelay: `${index * 0.35}s` }}>
          <span className={`absolute inset-0 h-9 w-9 rounded-full ${selectedId === shipment.id ? "bg-primary/40" : "bg-primary/25"} animate-pulse-ring`} />
          <span className={`relative grid h-9 w-9 place-items-center rounded-full border ${selectedId === shipment.id ? "border-primary bg-primary text-primary-foreground" : "border-primary/40 bg-background/90 text-primary"}`}>
            {shipment.mode === "Air" ? <Plane className="h-4 w-4" /> : shipment.mode === "Water" ? <Ship className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
          </span>
        </div>
      ))}
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
        {shipments.slice(0, 3).map((shipment) => <span key={shipment.id} className="rounded-full border border-border bg-background/70 px-3 py-1 text-xs backdrop-blur">{shipment.id} · {shipment.eta}</span>)}
      </div>
    </div>
  );
}

function ExplainablePanel() {
  const rows = [
    { icon: CloudRain, label: "Weather conditions", value: "82%", desc: "storm cells crossing route" },
    { icon: TrafficCone, label: "Traffic congestion", value: "61%", desc: "port and highway slowdown" },
    { icon: Gauge, label: "Historical delay patterns", value: "44%", desc: "similar lanes delayed this week" },
  ];
  return <div className="mt-4 grid gap-3">{rows.map((row) => <div key={row.label} className="rounded-2xl border border-border bg-muted/20 p-4"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><row.icon className="h-5 w-5 text-primary" /><div><p className="font-semibold">{row.label}</p><p className="text-sm text-muted-foreground">{row.desc}</p></div></div><span className="text-xl font-bold gradient-text">{row.value}</span></div></div>)}</div>;
}

function MetricCard({ icon: Icon, label, value, trend, tone = "primary", glowColor, borderColors }: { icon: typeof Truck; label: string; value: string; trend: string; tone?: "primary" | "warning" | "danger"; glowColor: string; borderColors: string[] }) {
  const toneClass = tone === "danger" ? "text-risk-high bg-risk-high/10" : tone === "warning" ? "text-risk-medium bg-risk-medium/10" : "text-primary bg-primary/10";
  return (
    <BorderGlow glowColor={glowColor} colors={borderColors} borderRadius={24} edgeSensitivity={20}>
      <div className="glass-panel h-full rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:shadow-glow">
        <div className="mb-5 flex items-center justify-between">
          <span className={`grid h-12 w-12 place-items-center rounded-2xl ${toneClass}`}>
            <Icon className="h-6 w-6" />
          </span>
          <span className="text-xs text-muted-foreground">LIVE</span>
        </div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-3xl font-bold">{value}</p>
        <p className="mt-3 text-sm text-muted-foreground">{trend}</p>
      </div>
    </BorderGlow>
  );
}

function ActionButton({ icon: Icon, label, onClick }: { icon: typeof Truck; label: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/10 px-4 py-4 font-semibold text-primary transition hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"><span className="flex items-center gap-3"><Icon className="h-5 w-5" />{label}</span><ChevronRight className="h-4 w-4" /></button>;
}

function RiskBadge({ risk }: { risk: Risk }) {
  return <span className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-bold ${riskStyles[risk]}`}>{risk} Risk</span>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-border bg-muted/20 p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 font-semibold">{value}</p></div>;
}

function RouteDetails({ shipments, mode }: { shipments: any[]; mode: Mode }) {
  const filtered = shipments.filter(s => s.mode === mode);
  const shipment = filtered[0] || shipments[0];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold">Route Details</h3>
        <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs text-primary">{shipment.id} - {shipment.name}</span>
      </div>
      <div className="flex flex-col gap-4">
        {shipment.checkpoints.map((cp: any, idx: number) => (
          <div key={idx} className="flex items-center gap-4 relative">
            {idx !== shipment.checkpoints.length - 1 && (
              <div className={`absolute left-[15px] top-8 h-full w-[2px] ${cp.status === 'cleared' ? 'bg-primary' : 'bg-muted-foreground/20'}`} />
            )}
            <div className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${cp.status === 'cleared' ? 'bg-primary border-primary text-primary-foreground shadow-glow' : cp.status === 'in-transit' ? 'bg-background border-primary text-primary animate-pulse' : 'bg-background border-muted-foreground/30 text-muted-foreground'}`}>
               {cp.status === 'cleared' ? <CheckCircle2 className="h-4 w-4" /> : <MapPin className="h-3 w-3" />}
            </div>
            <div className="pb-1">
              <p className={`font-semibold ${cp.status === 'pending' ? 'text-muted-foreground' : 'text-foreground'}`}>{cp.location}</p>
              <p className="text-xs text-muted-foreground">{cp.time} · <span className="uppercase tracking-wider">{cp.status}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({ label, value, editable = false }: { label: string; value: string; editable?: boolean }) {
  return <label className="block"><span className="mb-2 block text-sm text-muted-foreground">{label}</span><input readOnly={!editable} defaultValue={value} className="w-full rounded-2xl border border-border bg-input/70 px-4 py-3 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/25" /></label>;
}

function Comparison({ title, percent, risk, glowColor, borderColors }: { title: string; percent: number; risk: Risk; glowColor: string; borderColors: string[] }) {
  return (
    <BorderGlow glowColor={glowColor} colors={borderColors} borderRadius={24} edgeSensitivity={15}>
      <div className="rounded-3xl border border-border bg-muted/20 p-5 h-full">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold">{title}</h3>
          <RiskBadge risk={risk} />
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-hero" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Operational risk index: {percent}%</p>
      </div>
    </BorderGlow>
  );
}

function HelperModal({ helper, onClose }: { helper: (typeof helpers)[number]; onClose: () => void }) {
  return <div className="fixed inset-0 z-[60] grid place-items-center bg-background/75 p-4 backdrop-blur-xl"><div className="glass-panel w-full max-w-md rounded-3xl p-6"><div className="mb-6 flex items-start justify-between"><div><div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><helper.icon className="h-7 w-7" /></div><h2 className="text-2xl font-bold">{helper.title}</h2></div><button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl bg-muted/40"><X className="h-5 w-5" /></button></div><div className="space-y-3"><Info label="Name" value={helper.name} /><Info label="Distance" value={helper.distance} /><Info label="Contact" value={helper.contact} /></div><button onClick={onClose} className="mt-5 w-full rounded-2xl bg-hero px-5 py-3 font-bold text-primary-foreground">Dispatch Contact</button></div></div>;
}

function pageIcon(page: Page) {
  const className = "h-5 w-5";
  const icons: Record<Page, JSX.Element> = {
    Dashboard: <Gauge className={className} />,
    "Live Tracking": <MapPin className={className} />,
    "Route Optimization": <Route className={className} />,
    Simulation: <Sparkles className={className} />,
    Helpline: <Headphones className={className} />,
    Booking: <Truck className={className} />,
  };
  return icons[page];
}

const Index = AppShell;

export default Index;
