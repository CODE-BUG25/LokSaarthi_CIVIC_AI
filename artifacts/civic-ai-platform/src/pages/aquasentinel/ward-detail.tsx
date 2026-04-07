import { useParams, Link } from "wouter";
import { useGetWard, useListGroundwaterReadings, useListPredictions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Droplets, MapPin, AlertTriangle, Calendar, Activity, ShieldAlert } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, ComposedChart } from "recharts";

export default function WardDetail() {
  const params = useParams();
  const id = Number(params.id);

  const { data: ward, isLoading: wardLoading } = useGetWard(id, { query: { enabled: !!id } });
  const { data: readings, isLoading: readingsLoading } = useListGroundwaterReadings({ wardId: id }, { query: { enabled: !!id } });
  const { data: predictions, isLoading: predictionsLoading } = useListPredictions({ wardId: id }, { query: { enabled: !!id } });

  if (wardLoading) {
    return <div className="max-w-7xl mx-auto px-6 py-8"><Skeleton className="h-[600px] w-full rounded-xl" /></div>;
  }

  if (!ward) return <div className="p-8">Ward not found</div>;

  const isCritical = ward.riskLevel === 'critical' || ward.riskLevel === 'high';

  // Combine readings and predictions for the chart
  const chartData = [
    ...(readings?.map(r => ({
      date: r.date,
      historical: r.depthMeters,
      predicted: null,
      confidenceHigh: null,
      confidenceLow: null
    })) || []),
    ...(predictions?.map(p => ({
      date: p.predictionDate,
      historical: null,
      predicted: p.predictedDepth,
      confidenceHigh: p.confidenceHigh,
      confidenceLow: p.confidenceLow
    })) || [])
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6 pb-20">
      <div>
        <Link href="/aquasentinel" className="text-sm text-teal-500 hover:text-teal-400 flex items-center gap-1 mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to AquaSentinel
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              {ward.name}
            </h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> {ward.city}, {ward.state} • Aquifer: {ward.aquiferType}
            </p>
          </div>
          <WardRiskBadge level={ward.riskLevel} />
        </div>
      </div>

      {isCritical && ward.estimatedDayZero && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2 bg-destructive/20 rounded-full text-destructive">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-destructive font-bold text-lg">Critical Depletion Warning</h3>
            <p className="text-sm text-foreground/80 mt-1">
              ConvLSTM models predict aquifer collapse (Day Zero) by <span className="font-bold text-foreground">{ward.estimatedDayZero}</span> if current extraction rates continue.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricBox label="Current Depth" value={`${ward.currentDepth}m`} icon={<Droplets className="w-4 h-4 text-teal-500" />} />
        <MetricBox label="Depletion Rate" value={`${ward.depletionRate}m/yr`} icon={<Activity className="w-4 h-4 text-orange-500" />} />
        <MetricBox label="+6 Mo Forecast" value={`${ward.predictedDepthIn6Months}m`} icon={<Calendar className="w-4 h-4 text-muted-foreground" />} />
        <MetricBox label="Subsidence Rate" value={`${ward.subsidenceRateMmPerYear}mm/yr`} icon={<AlertTriangle className="w-4 h-4 text-destructive" />} />
      </div>

      <Card className="border-teal-500/20 bg-card">
        <CardHeader>
          <CardTitle>Telemetry & Predictive Forecast</CardTitle>
          <CardDescription>Historical piezometric data combined with ConvLSTM projections</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px]">
          {readingsLoading || predictionsLoading ? <Skeleton className="w-full h-full" /> : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', year: '2-digit' })}
                  minTickGap={50}
                />
                <YAxis 
                  domain={['dataMin - 5', 'dataMax + 5']} 
                  reversed // Depth goes down, so higher numbers are lower graphically
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  label={{ value: 'Depth Below Ground (m)', angle: -90, position: 'insideLeft', style: { fill: 'hsl(var(--muted-foreground))', fontSize: 12 } }}
                />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                  formatter={(value: number, name: string) => {
                    if (name === 'confidenceLow' || name === 'confidenceHigh') return null; // Don't show in tooltip
                    return [`${value.toFixed(1)}m`, name === 'historical' ? 'Recorded Depth' : 'Predicted Depth'];
                  }}
                />
                
                {/* Confidence Interval Area */}
                <Area 
                  type="monotone" 
                  dataKey="confidenceLow" 
                  stroke="none" 
                  fill="hsl(0 84% 60% / 0.1)" 
                  activeDot={false}
                />
                <Area 
                  type="monotone" 
                  dataKey="confidenceHigh" 
                  stroke="none" 
                  fill="hsl(var(--background))" // Hides the area above the high confidence to create a band
                  activeDot={false}
                />
                
                {/* Lines */}
                <Line type="step" dataKey="historical" stroke="hsl(188 86% 53%)" strokeWidth={3} dot={{ r: 4, fill: 'hsl(188 86% 53%)' }} activeDot={{ r: 6 }} name="historical" />
                <Line type="monotone" dataKey="predicted" stroke="hsl(0 84% 60%)" strokeWidth={3} strokeDasharray="5 5" dot={false} name="predicted" />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <Card className="bg-muted/20">
          <CardHeader>
            <CardTitle className="text-lg">Intervention Engine Output</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm dark:prose-invert">
              <p className="text-lg font-medium text-foreground">{ward.recommendedAction}</p>
              <div className="mt-4 text-muted-foreground flex flex-col gap-2">
                <p><strong>Rationale:</strong> High impervious fraction ({ward.imperviousFraction * 100}%) prevents natural recharge of the {ward.aquiferType} aquifer despite {ward.rainfallMmPerYear}mm annual rainfall.</p>
                <p><strong>Confidence:</strong> Action recommended based on 94% model confidence of critical depletion within 24 months.</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-muted/20">
          <CardHeader>
            <CardTitle className="text-lg">Hydro-Geological Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between pb-2 border-b border-border text-sm">
                <span className="text-muted-foreground">Aquifer Type</span>
                <span className="font-medium">{ward.aquiferType}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-border text-sm">
                <span className="text-muted-foreground">Annual Rainfall</span>
                <span className="font-medium">{ward.rainfallMmPerYear} mm</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-border text-sm">
                <span className="text-muted-foreground">Impervious Surface Area</span>
                <span className="font-medium">{(ward.imperviousFraction * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subsidence Risk</span>
                <span className="font-medium text-destructive">{ward.subsidenceRateMmPerYear} mm/yr</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricBox({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {icon}
      </div>
      <p className="text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function WardRiskBadge({ level }: { level: string }) {
  switch (level) {
    case 'critical': return <Badge variant="destructive" className="bg-destructive text-destructive-foreground px-3 py-1 text-sm">CRITICAL RISK</Badge>;
    case 'high': return <Badge variant="outline" className="bg-orange-500/20 text-orange-500 border-orange-500/30 px-3 py-1 text-sm">HIGH RISK</Badge>;
    case 'moderate': return <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30 px-3 py-1 text-sm">MODERATE RISK</Badge>;
    default: return <Badge variant="outline" className="bg-teal-500/20 text-teal-500 border-teal-500/30 px-3 py-1 text-sm">LOW RISK</Badge>;
  }
}
