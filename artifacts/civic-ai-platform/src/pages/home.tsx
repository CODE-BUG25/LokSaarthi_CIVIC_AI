import { Link } from "wouter";
import { ArrowRight, Activity, Droplets, Mic, Database, ShieldAlert, BarChart3 } from "lucide-react";
import { useGetPlatformStats } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: stats, isLoading } = useGetPlatformStats();

  return (
    <div className="flex flex-col gap-16 pb-20">
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32 flex flex-col items-center text-center">
          <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8 backdrop-blur-sm">
            <Activity className="w-4 h-4 mr-2" />
            Active Research Mission
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 max-w-4xl text-foreground">
            Dual-System AI Intelligence for <span className="text-primary">Civic Crises</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
            Showcasing two cutting-edge machine learning pipelines engineered for India's scale: multilingual grievance resolution and spatiotemporal groundwater depletion prediction.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
            <Link href="/nagarvaani" className="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 w-full h-14 text-lg bg-primary hover:bg-primary/90 text-primary-foreground group">
                <Mic className="w-5 h-5 mr-2" />
                Explore NagarVaani
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/aquasentinel" className="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 w-full h-14 text-lg border border-teal-500/30 hover:bg-teal-500/10 text-teal-400 group">
                <Droplets className="w-5 h-5 mr-2" />
                Explore AquaSentinel
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="col-span-1 lg:col-span-3 mb-4">
            <h2 className="text-2xl font-semibold tracking-tight border-b border-border pb-4 flex items-center">
              <BarChart3 className="w-6 h-6 mr-3 text-primary" />
              Platform Scale
            </h2>
          </div>

          {isLoading || !stats ? (
            Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl bg-card border border-border" />
            ))
          ) : (
            <>
              <StatCard label="Grievances Processed" value={stats.grievancesTotal.toLocaleString()} trend="+12% this week" />
              <StatCard label="Resolution Rate" value={`${Math.round((stats.grievancesResolved / stats.grievancesTotal) * 100)}%`} trend="78% baseline" highlight />
              <StatCard label="Languages Supported" value={stats.languagesSupported} trend="Across India" />
              <StatCard label="Wards Monitored" value={stats.wardsMonitored.toLocaleString()} trend="High-res satellite data" />
              <StatCard label="Cities in Crisis" value={21} trend="Day Zero imminent" highlight isAlert />
              <StatCard label="Prediction Accuracy" value={`${(stats.avgPredictionAccuracy * 100).toFixed(1)}%`} trend="Spatiotemporal ML" />
            </>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 w-full mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-card border border-border p-8 rounded-2xl flex flex-col items-start relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Mic className="w-48 h-48 text-primary" />
            </div>
            <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-6">
              NLP & Speech Pipeline
            </div>
            <h3 className="text-3xl font-bold mb-4">NagarVaani</h3>
            <p className="text-muted-foreground mb-8 text-lg leading-relaxed flex-1">
              An end-to-end multilingual speech-to-text and classification pipeline designed for civic grievances. Breaking the language barrier in citizen-government interaction.
            </p>
            <Link href="/nagarvaani" className="text-primary font-medium inline-flex items-center hover:underline">
              Access Dashboard <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="bg-card border border-teal-500/20 p-8 rounded-2xl flex flex-col items-start relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Droplets className="w-48 h-48 text-teal-500" />
            </div>
            <div className="inline-flex items-center rounded-full bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-400 mb-6">
              Spatiotemporal ML
            </div>
            <h3 className="text-3xl font-bold mb-4 text-foreground">AquaSentinel</h3>
            <p className="text-muted-foreground mb-8 text-lg leading-relaxed flex-1">
              Combining InSAR satellite subsidence data with ground telemetry to predict ward-level aquifer depletion before critical "Day Zero" events occur.
            </p>
            <Link href="/aquasentinel" className="text-teal-400 font-medium inline-flex items-center hover:underline">
              Access Dashboard <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, trend, highlight = false, isAlert = false }: { label: string, value: string | number, trend: string, highlight?: boolean, isAlert?: boolean }) {
  return (
    <div className={`p-6 rounded-xl border ${isAlert ? 'border-destructive/30 bg-destructive/5' : highlight ? 'border-primary/30 bg-primary/5' : 'border-border bg-card'} flex flex-col`}>
      <p className="text-sm font-medium text-muted-foreground mb-2">{label}</p>
      <p className={`text-4xl font-bold mb-2 tracking-tight ${isAlert ? 'text-destructive' : highlight ? 'text-primary' : 'text-foreground'}`}>{value}</p>
      <p className={`text-xs ${isAlert ? 'text-destructive/80' : 'text-muted-foreground'}`}>{trend}</p>
    </div>
  );
}
