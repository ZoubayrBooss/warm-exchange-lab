import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Thermometer, Flame, Snowflake, Zap, Activity } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Cross-Flow Heat Exchanger Simulator" },
      {
        name: "description",
        content:
          "Interactive cross-flow heat exchanger simulator: tune NTU, capacity ratio, and inlet temperatures to see effectiveness, heat transfer rate, and outlet temperatures in real time.",
      },
    ],
  }),
});

type SliderRowProps = {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  decimals?: number;
};

function SliderRow({ label, unit, value, min, max, step, onChange, decimals = 1 }: SliderRowProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <span className="font-mono text-sm tabular-nums text-muted-foreground">
          {value.toFixed(decimals)} <span className="text-xs">{unit}</span>
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0])}
      />
      <div className="flex justify-between text-[10px] text-muted-foreground/70">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

function Gauge({
  icon,
  label,
  value,
  unit,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  accent: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
          <span className={accent}>{icon}</span>
          {label}
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="font-mono text-3xl font-semibold tabular-nums text-foreground">
            {value}
          </span>
          <span className="text-sm text-muted-foreground">{unit}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function Thermo({
  label,
  inT,
  outT,
  domainMin,
  domainMax,
  color,
}: {
  label: string;
  inT: number;
  outT: number;
  domainMin: number;
  domainMax: number;
  color: "hot" | "cold";
}) {
  const pct = (t: number) =>
    Math.max(0, Math.min(100, ((t - domainMin) / (domainMax - domainMin)) * 100));
  const fillColor =
    color === "hot" ? "var(--color-hot)" : "var(--color-cold)";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <svg viewBox="0 0 80 220" className="h-56 w-20">
        <defs>
          <linearGradient id={`grad-${color}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={fillColor} stopOpacity="0.5" />
            <stop offset="100%" stopColor={fillColor} stopOpacity="1" />
          </linearGradient>
        </defs>
        {/* tube */}
        <rect
          x="32"
          y="10"
          width="16"
          height="170"
          rx="8"
          className="fill-muted stroke-border"
          strokeWidth="1"
        />
        {/* in fill */}
        <rect
          x="32"
          y={10 + (170 * (100 - pct(inT))) / 100}
          width="16"
          height={(170 * pct(inT)) / 100}
          rx="8"
          fill={`url(#grad-${color})`}
          opacity="0.35"
        />
        {/* out fill */}
        <rect
          x="32"
          y={10 + (170 * (100 - pct(outT))) / 100}
          width="16"
          height={(170 * pct(outT)) / 100}
          rx="8"
          fill={`url(#grad-${color})`}
        />
        {/* bulb */}
        <circle cx="40" cy="190" r="18" fill={fillColor} />
        {/* tick marks */}
        {[0, 25, 50, 75, 100].map((p) => (
          <line
            key={p}
            x1="50"
            x2="56"
            y1={10 + (170 * (100 - p)) / 100}
            y2={10 + (170 * (100 - p)) / 100}
            className="stroke-border"
            strokeWidth="1"
          />
        ))}
      </svg>
      <div className="grid grid-cols-2 gap-2 text-center text-xs">
        <div>
          <div className="text-muted-foreground">In</div>
          <div className="font-mono font-semibold text-foreground">{inT.toFixed(1)}°</div>
        </div>
        <div>
          <div className="text-muted-foreground">Out</div>
          <div className="font-mono font-semibold text-foreground">{outT.toFixed(1)}°</div>
        </div>
      </div>
    </div>
  );
}

function Index() {
  const [dark, setDark] = useState(false);
  const [Th, setTh] = useState(90);
  const [Tc, setTc] = useState(20);
  const [NTU, setNTU] = useState(2);
  const [Cr, setCr] = useState(0.6);
  const [Cmin, setCmin] = useState(100);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const { eff, Q, ThOut, TcOut } = useMemo(() => {
    const eff = 1 - Math.exp(-NTU * Math.pow(1 + Cr * Cr, -0.5));
    const Q = eff * Cmin * (Th - Tc);
    const ThOut = Th - Q / Cmin;
    const Cmax = Cmin / Cr;
    const TcOut = Tc + Q / Cmax;
    return { eff, Q, ThOut, TcOut };
  }, [Th, Tc, NTU, Cr, Cmin]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">Cross-Flow Heat Exchanger</h1>
              <p className="text-xs text-muted-foreground">Interactive ε-NTU simulator</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          {/* Inputs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Inputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <SliderRow
                label="Hot inlet temperature"
                unit="°C"
                value={Th}
                min={60}
                max={120}
                step={0.5}
                onChange={setTh}
              />
              <SliderRow
                label="Cold inlet temperature"
                unit="°C"
                value={Tc}
                min={10}
                max={30}
                step={0.5}
                onChange={setTc}
              />
              <SliderRow
                label="NTU"
                unit=""
                value={NTU}
                min={0.5}
                max={5}
                step={0.05}
                decimals={2}
                onChange={setNTU}
              />
              <SliderRow
                label="Capacity ratio C*"
                unit=""
                value={Cr}
                min={0.2}
                max={1}
                step={0.01}
                decimals={2}
                onChange={setCr}
              />
              <SliderRow
                label="C_min"
                unit="W/K"
                value={Cmin}
                min={10}
                max={200}
                step={1}
                decimals={0}
                onChange={setCmin}
              />
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/40 p-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    UA = NTU · C_min
                  </div>
                  <div className="font-mono text-lg font-semibold tabular-nums text-foreground">
                    {(NTU * Cmin).toFixed(1)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">W/K</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    C_max = C_min / C*
                  </div>
                  <div className="font-mono text-lg font-semibold tabular-nums text-foreground">
                    {(Cmin / Cr).toFixed(1)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">W/K</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Gauges + diagram */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Gauge
                icon={<Zap className="h-4 w-4" />}
                label="Effectiveness ε"
                value={(eff * 100).toFixed(1)}
                unit="%"
                accent="text-primary"
              />
              <Gauge
                icon={<Activity className="h-4 w-4" />}
                label="Heat transfer Q"
                value={Q.toFixed(1)}
                unit="W"
                accent="text-primary"
              />
              <Gauge
                icon={<Flame className="h-4 w-4" />}
                label="Hot outlet"
                value={ThOut.toFixed(1)}
                unit="°C"
                accent="text-hot"
              />
              <Gauge
                icon={<Snowflake className="h-4 w-4" />}
                label="Cold outlet"
                value={TcOut.toFixed(1)}
                unit="°C"
                accent="text-cold"
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Thermometer className="h-4 w-4" /> Temperature diagram
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-around gap-4">
                  <Thermo
                    label="Hot stream"
                    inT={Th}
                    outT={ThOut}
                    domainMin={0}
                    domainMax={130}
                    color="hot"
                  />
                  <Thermo
                    label="Cold stream"
                    inT={Tc}
                    outT={TcOut}
                    domainMin={0}
                    domainMax={130}
                    color="cold"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Explanation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">About cross-flow heat exchangers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              In a <span className="text-foreground font-medium">cross-flow heat exchanger</span>, the
              hot and cold fluids move perpendicular to each other. They are widely used in radiators,
              air conditioners, and gas-to-liquid heat recovery, where one fluid is typically a gas and
              the other a liquid.
            </p>
            <p>
              The <span className="text-foreground font-medium">ε-NTU method</span> relates the
              dimensionless <em>Number of Transfer Units</em> (NTU = UA / C<sub>min</sub>) and the
              capacity ratio C* = C<sub>min</sub>/C<sub>max</sub> to the effectiveness ε — the ratio of
              actual heat transfer to the maximum thermodynamically possible.
            </p>
            <p className="font-mono text-xs text-foreground">
              ε = 1 − exp(−NTU · (1 + C*²)<sup>−1/2</sup>)
            </p>
            <p>
              Once ε is known, Q = ε · C<sub>min</sub> · (T<sub>h,in</sub> − T<sub>c,in</sub>), and the
              outlet temperatures follow from energy balances on each stream.
            </p>
          </CardContent>
        </Card>

        <footer className="pt-4 text-center text-xs text-muted-foreground">
          Educational simulator · Approximate correlation for both fluids unmixed
        </footer>
      </main>
    </div>
  );
}
