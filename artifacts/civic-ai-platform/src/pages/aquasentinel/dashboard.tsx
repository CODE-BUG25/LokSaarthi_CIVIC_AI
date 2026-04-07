import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useGetCityRiskSummary, useGetInsarTimeseries, useListWards } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { Droplets, Activity, MapPin, AlertTriangle, ArrowRight, Search, ChevronDown, ChevronUp, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const RISK_ORDER = { critical: 0, high: 1, moderate: 2, low: 3 };

export default function AquaSentinelDashboard() {
  const { data: cityRisks, isLoading: risksLoading } = useGetCityRiskSummary();
  const { data: insarData, isLoading: insarLoading } = useGetInsarTimeseries();
  const { data: wards, isLoading: wardsLoading } = useListWards();
  
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [showAllCities, setShowAllCities] = useState(false);

  const filteredCities = useMemo(() => {
    if (!cityRisks) return [];
    return cityRisks
      .filter(c => {
        const matchSearch = !search || c.city.toLowerCase().includes(search.toLowerCase()) || c.state.toLowerCase().includes(search.toLowerCase());
        const matchRisk = riskFilter === "all" || (
          riskFilter === "critical" ? c.criticalWards > 0 :
          riskFilter === "high" ? c.highRiskWards > 0 && c.criticalWards === 0 :
          riskFilter === "safe" ? c.criticalWards === 0 && c.highRiskWards === 0 : true
        );
        return matchSearch && matchRisk;
      })
      .sort((a, b) => b.avgDepletionRate - a.avgDepletionRate);
  }, [cityRisks, search, riskFilter]);

  const filteredWards = useMemo(() => {
    if (!wards) return [];
    return wards
      .filter(w => !search || w.city.toLowerCase().includes(search.toLowerCase()) || w.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => (RISK_ORDER[a.riskLevel as keyof typeof RISK_ORDER] ?? 4) - (RISK_ORDER[b.riskLevel as keyof typeof RISK_ORDER] ?? 4));
  }, [wards, search]);

  const displayedCities = showAllCities ? filteredCities : filteredCities.slice(0, 6);
  const criticalCount = cityRisks?.filter(c => c.criticalWards > 0).length ?? 0;
  const totalCities = cityRisks?.length ?? 0;

  const insar5Cities = Array.from(new Set(insarData?.map(d => d.city) ?? [])).slice(0, 5);
  const lineColors = ["hsl(188 86% 53%)", "hsl(38 92% 50%)", "hsl(0 84% 60%)", "hsl(270 80% 65%)", "hsl(120 60% 50%)"];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-semibold text-teal-400 mb-2 uppercase tracking-wider border border-teal-500/20">
            System II: Active
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Droplets className="text-teal-500 w-8 h-8" />
            AquaSentinel
          </h1>
          <p className="text-muted-foreground mt-1">Spatiotemporal Groundwater Depletion Prediction · {totalCities} Indian Cities Monitored</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-destructive">{criticalCount}</p>
            <p className="text-xs text-muted-foreground">Cities Critical</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-right">
            <p className="text-2xl font-bold text-teal-400">{totalCities}</p>
            <p className="text-xs text-muted-foreground">Cities Monitored</p>
          </div>
        </div>
      </div>

      {/* Search + Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9 bg-card border-border"
            placeholder="Search city or state across India..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {["all", "critical", "high", "safe"].map(f => (
            <Button
              key={f}
              size="sm"
              variant={riskFilter === f ? "default" : "outline"}
              onClick={() => setRiskFilter(f)}
              className={`capitalize text-xs ${riskFilter === f ? "" : "border-border text-muted-foreground hover:text-foreground"}`}
            >
              {f === "critical" ? (
                <><AlertTriangle className="w-3 h-3 mr-1 text-destructive" />Critical</>
              ) : f === "high" ? (
                <><Filter className="w-3 h-3 mr-1 text-orange-400" />High Risk</>
              ) : f === "safe" ? (
                <><Droplets className="w-3 h-3 mr-1 text-teal-400" />Safe</>
              ) : "All Cities"}
            </Button>
          ))}
        </div>
      </div>

      {/* City Risk Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">City Risk Overview</h2>
          <span className="text-xs text-muted-foreground">{filteredCities.length} cities</span>
        </div>
        {risksLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
        ) : filteredCities.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <MapPin className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p>No cities found for &ldquo;{search}&rdquo;</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <AnimatePresence>
                {displayedCities.map((city, i) => (
                  <motion.div
                    key={city.city}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Card className={`bg-card/50 backdrop-blur h-full ${city.criticalWards > 0 ? "border-destructive/30" : city.highRiskWards > 0 ? "border-orange-500/20" : "border-teal-500/20"}`}>
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-base font-bold leading-tight">{city.city}</h3>
                            <p className="text-xs text-muted-foreground">{city.state}</p>
                          </div>
                          <RiskSummaryBadge city={city} />
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-[11px] text-muted-foreground mb-0.5">Avg Depletion</p>
                            <p className="font-semibold text-teal-400 text-base">{city.avgDepletionRate.toFixed(2)}m/yr</p>
                          </div>
                          <div>
                            <p className="text-[11px] text-muted-foreground mb-0.5">Day Zero Est.</p>
                            <p className={`font-semibold text-base ${city.criticalWards > 0 ? "text-destructive" : "text-orange-400"}`}>{city.estimatedYearZero}</p>
                          </div>
                        </div>
                        <div className="mt-3 pt-2 border-t border-border text-xs text-muted-foreground flex items-center justify-between">
                          <span><span className="text-foreground font-medium">{city.criticalWards}</span> critical / <span className="text-foreground font-medium">{city.totalWards}</span> wards</span>
                          <DepletionBar rate={city.avgDepletionRate} />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            {filteredCities.length > 6 && (
              <Button
                variant="outline"
                className="w-full mt-4 border-border text-muted-foreground hover:text-foreground"
                onClick={() => setShowAllCities(v => !v)}
              >
                {showAllCities ? (
                  <><ChevronUp className="w-4 h-4 mr-2" />Show Less</>
                ) : (
                  <><ChevronDown className="w-4 h-4 mr-2" />Show {filteredCities.length - 6} More Cities</>
                )}
              </Button>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-8">
          {/* InSAR Chart */}
          <Card className="bg-card/50 border-teal-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-500" />
                Regional Land Subsidence (InSAR) — Top 5 Most Depleted Cities
              </CardTitle>
              <CardDescription>Sentinel-1 radar interferometry time-series · Negative values = surface sinking</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              {insarLoading ? <Skeleton className="w-full h-full" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(v) => new Date(v).getFullYear().toString()}
                      minTickGap={30}
                      type="category"
                      allowDuplicatedCategory={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      label={{ value: "Subsidence (mm)", angle: -90, position: "insideLeft", style: { fill: "hsl(var(--muted-foreground))", fontSize: 11 } }}
                    />
                    <RechartsTooltip
                      contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                      labelFormatter={(label) => new Date(label).toLocaleDateString("en-IN", { year: "numeric", month: "short" })}
                    />
                    {insar5Cities.map((city, i) => (
                      <Line
                        key={city}
                        type="monotone"
                        dataKey="subsidenceMm"
                        data={insarData?.filter(d => d.city === city)}
                        name={city}
                        stroke={lineColors[i % lineColors.length]}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 5 }}
                        animationDuration={1500}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
              <div className="flex flex-wrap gap-3 mt-3">
                {insar5Cities.map((city, i) => (
                  <div key={city} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="w-3 h-0.5 rounded-full inline-block" style={{ background: lineColors[i % lineColors.length] }} />
                    {city}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="bg-muted/30 border border-border rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2">Methodology: Spatial Fusion Model</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AquaSentinel correlates mm-scale land subsidence from satellite radar (InSAR) with sparse piezometric ground well data across {totalCities} Indian cities. Using Kriging interpolation and ConvLSTM networks, the system accurately estimates aquifer depletion in unmonitored zones — covering Indo-Gangetic alluvial plains, Deccan basaltic formations, and hard-rock crystalline terrains.
            </p>
          </div>
        </div>

        {/* Ward List with search */}
        <div className="xl:col-span-1">
          <Card className="h-full border-border">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle>Monitored Wards</CardTitle>
              <CardDescription>
                {search ? `${filteredWards.length} matching wards` : `${wards?.length ?? 0} wards · ConvLSTM risk classification`}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 max-h-[550px] overflow-y-auto">
              {wardsLoading ? (
                <div className="p-4 space-y-3">
                  {Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : filteredWards.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  <MapPin className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  No wards match your search
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredWards.map(ward => (
                    <Link key={ward.id} href={`/aquasentinel/wards/${ward.id}`}>
                      <div className="p-3.5 hover:bg-muted/50 transition-colors cursor-pointer group flex items-center justify-between">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 mb-1">
                            <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                            <h4 className="font-medium text-sm truncate">{ward.name}, {ward.city}</h4>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-muted-foreground">Depth: <span className="text-foreground">{ward.currentDepth}m</span></span>
                            <span className="text-muted-foreground">·</span>
                            <span className="text-muted-foreground">Rate: <span className="text-foreground">{ward.depletionRate}m/yr</span></span>
                          </div>
                          <p className="text-[11px] text-muted-foreground/70 mt-0.5">{ward.state}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-2 shrink-0">
                          <WardRiskBadge level={ward.riskLevel} />
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function RiskSummaryBadge({ city }: { city: { criticalWards: number; highRiskWards: number } }) {
  if (city.criticalWards > 0) return <Badge variant="destructive" className="text-[10px] animate-pulse">CRITICAL</Badge>;
  if (city.highRiskWards > 0) return <Badge variant="outline" className="bg-orange-500/10 text-orange-400 border-orange-500/20 text-[10px]">HIGH RISK</Badge>;
  return <Badge variant="outline" className="bg-teal-500/10 text-teal-400 border-teal-500/20 text-[10px]">MODERATE</Badge>;
}

function DepletionBar({ rate }: { rate: number }) {
  const pct = Math.min(100, (rate / 5) * 100);
  const color = rate >= 3 ? "bg-destructive" : rate >= 1.5 ? "bg-orange-500" : "bg-teal-500";
  return (
    <div className="flex items-center gap-1">
      <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function WardRiskBadge({ level }: { level: string }) {
  switch (level) {
    case "critical": return <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 text-[10px]">Critical</Badge>;
    case "high": return <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20 text-[10px]">High</Badge>;
    case "moderate": return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px]">Moderate</Badge>;
    default: return <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-[10px]">Low</Badge>;
  }
}
