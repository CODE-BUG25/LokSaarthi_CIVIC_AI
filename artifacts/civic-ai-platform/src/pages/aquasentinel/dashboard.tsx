import { useState } from "react";
import { Link } from "wouter";
import { useGetCityRiskSummary, useGetInsarTimeseries, useListWards } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Droplets, Activity, MapPin, AlertTriangle, ArrowRight, ThermometerSun } from "lucide-react";

export default function AquaSentinelDashboard() {
  const { data: cityRisks, isLoading: risksLoading } = useGetCityRiskSummary();
  const { data: insarData, isLoading: insarLoading } = useGetInsarTimeseries();
  const { data: wards, isLoading: wardsLoading } = useListWards();

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-semibold text-teal-400 mb-2 uppercase tracking-wider border border-teal-500/20">
            System II: Active
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Droplets className="text-teal-500 w-8 h-8" />
            AquaSentinel
          </h1>
          <p className="text-muted-foreground mt-1">Spatiotemporal Groundwater Depletion Prediction</p>
        </div>
      </div>

      {/* City Risk Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {risksLoading ? (
          Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
        ) : (
          cityRisks?.map(city => (
            <Card key={city.city} className={`bg-card/50 backdrop-blur ${city.criticalWards > 0 ? 'border-destructive/30' : 'border-teal-500/20'}`}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{city.city}</h3>
                    <p className="text-sm text-muted-foreground">{city.state}</p>
                  </div>
                  {city.criticalWards > 0 && (
                    <Badge variant="destructive" className="animate-pulse">CRITICAL</Badge>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Avg Depletion</p>
                    <p className="font-semibold text-teal-400">{city.avgDepletionRate.toFixed(2)}m / yr</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Est. Day Zero</p>
                    <p className="font-semibold text-destructive">{city.estimatedYearZero}</p>
                  </div>
                  <div className="col-span-2 mt-2 pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      <span className="text-foreground font-medium">{city.criticalWards} critical wards</span> out of {city.totalWards} monitored
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-8">
          {/* Main InSAR Chart */}
          <Card className="bg-card/50 border-teal-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-500" />
                Regional Land Subsidence (InSAR)
              </CardTitle>
              <CardDescription>Sentinel-1 radar interferometry time-series across monitored cities</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              {insarLoading ? <Skeleton className="w-full h-full" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={insarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(val) => new Date(val).getFullYear().toString()}
                      minTickGap={30}
                    />
                    <YAxis 
                      tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      label={{ value: 'Subsidence (mm)', angle: -90, position: 'insideLeft', style: { fill: 'hsl(var(--muted-foreground))', fontSize: 12 } }}
                    />
                    <RechartsTooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      labelFormatter={(label) => new Date(label).toLocaleDateString()}
                    />
                    {Array.from(new Set(insarData?.map(d => d.city))).map((city, i) => (
                      <Line 
                        key={city}
                        type="monotone" 
                        dataKey="subsidenceMm" 
                        data={insarData?.filter(d => d.city === city)}
                        name={city}
                        stroke={['hsl(188 86% 53%)', 'hsl(38 92% 50%)', 'hsl(0 84% 60%)'][i % 3]} 
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 6 }}
                        animationDuration={2000}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
          
          <div className="bg-muted/30 border border-border rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2">Methodology Highlight: Spatial Fusion</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AquaSentinel correlates mm-scale land subsidence from satellite radar (InSAR) with sparse piezometric ground well data. Using Kriging interpolation and ConvLSTM networks, the system accurately estimates aquifer depletion in unmonitored zones, circumventing the need for dense sensor networks.
            </p>
          </div>
        </div>

        {/* Ward List */}
        <div className="xl:col-span-1">
          <Card className="h-full border-border">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle>Monitored Wards</CardTitle>
              <CardDescription>Risk classification via ConvLSTM</CardDescription>
            </CardHeader>
            <CardContent className="p-0 max-h-[500px] overflow-y-auto">
              {wardsLoading ? (
                <div className="p-4 space-y-4">
                  {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {wards?.map(ward => (
                    <Link key={ward.id} href={`/aquasentinel/wards/${ward.id}`}>
                      <div className="p-4 hover:bg-muted/50 transition-colors cursor-pointer group flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <MapPin className="w-3 h-3 text-muted-foreground" />
                            <h4 className="font-medium text-sm">{ward.name}, {ward.city}</h4>
                          </div>
                          <div className="flex items-center gap-3 text-xs">
                            <span className="text-muted-foreground">Depth: <span className="text-foreground">{ward.currentDepth}m</span></span>
                            <span className="text-muted-foreground">Rate: <span className="text-foreground">{ward.depletionRate}m/yr</span></span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <WardRiskBadge level={ward.riskLevel} />
                          <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0" />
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

function WardRiskBadge({ level }: { level: string }) {
  switch (level) {
    case 'critical': return <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 text-[10px]">Critical</Badge>;
    case 'high': return <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20 text-[10px]">High Risk</Badge>;
    case 'moderate': return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px]">Moderate</Badge>;
    default: return <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-[10px]">Low Risk</Badge>;
  }
}
