import { useState } from "react";
import { Link } from "wouter";
import { useGetGrievanceStats, useGetLanguageBreakdown, useGetDepartmentBreakdown, useListGrievances, useProcessGrievanceVoice, useGetGrievance } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { Mic, Activity, CheckCircle2, AlertTriangle, MapPin, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import VoiceRecorder from "@/components/VoiceRecorder";

const LANGUAGES = [
  "Hindi", "Bengali", "Telugu", "Marathi", "Tamil", "Gujarati", "Kannada", "Malayalam", "Odia", "Punjabi", "Assamese", "Bhojpuri"
];

export default function NagarVaaniDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetGrievanceStats();
  const { data: langBreakdown, isLoading: langLoading } = useGetLanguageBreakdown();
  const { data: deptBreakdown, isLoading: deptLoading } = useGetDepartmentBreakdown();
  const { data: recentGrievances, isLoading: grievancesLoading } = useListGrievances();

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary mb-2 uppercase tracking-wider border border-primary/20">
            System I: Active
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Mic className="text-primary w-8 h-8" />
            NagarVaani
          </h1>
          <p className="text-muted-foreground mt-1">Multilingual Speech-to-Text Civic Intelligence</p>
        </div>
        <Link href="/nagarvaani/grievances">
          <Button variant="outline" className="border-primary/20 hover:bg-primary/10 text-primary">
            Manage Grievances
          </Button>
        </Link>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatBox label="Total Processed" value={stats?.total.toLocaleString()} loading={statsLoading} />
        <StatBox label="Pending Review" value={stats?.pending.toLocaleString()} loading={statsLoading} />
        <StatBox label="Resolved" value={stats?.resolved.toLocaleString()} loading={statsLoading} />
        <StatBox label="Critical" value={stats?.critical.toLocaleString()} loading={statsLoading} highlight />
        <StatBox label="Languages Served" value={stats?.languagesServed} loading={statsLoading} />
        <StatBox label="Task Completion" value={`${stats?.taskCompletionRate}%`} loading={statsLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="col-span-1 lg:col-span-2 space-y-8">
          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-card/50 backdrop-blur border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Language Distribution</CardTitle>
                <CardDescription>Volume by primary dialect</CardDescription>
              </CardHeader>
              <CardContent className="h-[250px] p-4">
                {langLoading ? <Skeleton className="w-full h-full" /> : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={langBreakdown} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <XAxis type="number" hide />
                      <YAxis dataKey="language" type="category" width={80} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                        {langBreakdown?.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={`hsl(var(--primary) / ${0.5 + (entry.count / (langBreakdown[0]?.count || 1)) * 0.5})`} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            
            <Card className="bg-card/50 backdrop-blur border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Department Routing</CardTitle>
                <CardDescription>Zero-shot classification</CardDescription>
              </CardHeader>
              <CardContent className="h-[250px] p-4">
                {deptLoading ? <Skeleton className="w-full h-full" /> : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={deptBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="department"
                        stroke="none"
                      >
                        {deptBreakdown?.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--destructive))', 'hsl(var(--muted-foreground))'][index % 4]} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Grievances List */}
          <Card className="bg-card/50 backdrop-blur border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg">Live Telemetry Feed</CardTitle>
                <CardDescription>Recently processed inputs</CardDescription>
              </div>
              <Link href="/nagarvaani/grievances" className="text-xs text-primary hover:underline">View All</Link>
            </CardHeader>
            <CardContent>
              {grievancesLoading ? (
                <div className="space-y-4">
                  {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : (
                <div className="space-y-3">
                  {recentGrievances?.slice(0, 5).map(g => (
                    <div key={g.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-background/50">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${g.severity === 'critical' ? 'bg-destructive/10 text-destructive' : g.severity === 'medium' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                          {g.severity === 'critical' ? <AlertTriangle className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium line-clamp-1">{g.formalComplaint || g.originalText}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <Badge variant="outline" className="text-[10px] h-4 px-1 py-0">{g.department}</Badge>
                            <span>•</span>
                            <span>{g.language}</span>
                            <span>•</span>
                            <span className="flex items-center"><MapPin className="w-3 h-3 mr-0.5" />{g.location || 'Unknown'}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <StatusBadge status={g.status} />
                        <span className="text-[10px] text-muted-foreground">{new Date(g.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Live Demo Panel */}
        <div className="col-span-1">
          <DemoPanel />
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, loading, highlight = false }: { label: string, value?: string | number, loading: boolean, highlight?: boolean }) {
  return (
    <div className={`p-4 rounded-xl border ${highlight ? 'border-destructive/30 bg-destructive/5' : 'border-border bg-card'} flex flex-col justify-between`}>
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      {loading ? <Skeleton className="h-8 w-16 mt-1" /> : (
        <p className={`text-2xl font-bold ${highlight ? 'text-destructive' : 'text-foreground'}`}>{value}</p>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'resolved': return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 text-[10px]">Resolved</Badge>;
    case 'under_review': return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px]">Reviewing</Badge>;
    case 'rejected': return <Badge variant="outline" className="bg-muted text-muted-foreground text-[10px]">Rejected</Badge>;
    default: return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px]">Pending</Badge>;
  }
}

function DemoPanel() {
  const [name, setName] = useState("");
  const [lang, setLang] = useState("");
  const [text, setText] = useState("");
  const [location, setLocation] = useState("");
  const [step, setStep] = useState<number>(0);
  
  const processVoice = useProcessGrievanceVoice();

  const handleProcess = () => {
    if (!name || !lang || !text) return;
    
    setStep(1);
    
    // Simulate animated pipeline delay
    setTimeout(() => setStep(2), 600);
    setTimeout(() => setStep(3), 1200);
    setTimeout(() => {
      processVoice.mutate({ data: { citizenName: name, language: lang, voiceText: text, location: location || 'Unknown' } }, {
        onSuccess: () => setStep(4)
      });
    }, 1800);
  };

  const reset = () => {
    setName(""); setLang(""); setText(""); setLocation(""); setStep(0); processVoice.reset();
  };

  return (
    <Card className="border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.05)] bg-card overflow-hidden sticky top-24">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-primary" />
          Live Inference Test
        </CardTitle>
        <CardDescription>Simulate audio processing pipeline</CardDescription>
      </CardHeader>
      <CardContent>
        {step === 0 ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Subject Name</Label>
              <Input placeholder="e.g. Ramesh Kumar" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Source Dialect/Language</Label>
              <Select value={lang} onValueChange={setLang}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Location (Optional)</Label>
              <Input placeholder="e.g. Ward 4, Pune" value={location} onChange={e => setLocation(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Raw Input (Speech Transcript)</Label>
              <VoiceRecorder
                selectedLanguage={lang || "Hindi"}
                onTranscript={(t) => setText(prev => prev ? prev + " " + t : t)}
              />
              <Textarea 
                placeholder="Type or use voice recorder above..." 
                className="min-h-[100px] resize-none font-medium"
                value={text}
                onChange={e => setText(e.target.value)}
              />
            </div>
            <Button 
              className="w-full mt-2" 
              disabled={!name || !lang || !text}
              onClick={handleProcess}
            >
              <Activity className="w-4 h-4 mr-2" /> Execute Pipeline
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-3 font-mono text-sm relative">
              <div className="absolute left-[11px] top-4 bottom-4 w-[2px] bg-border z-0" />
              
              <PipelineStep active={step >= 1} current={step === 1} label="T1: Speech-to-Text (IndicWav2Vec)" />
              <PipelineStep active={step >= 2} current={step === 2} label="T2: Intent Classification (IndicBERT)" />
              <PipelineStep active={step >= 3} current={step === 3} label="T3: Formal Generation (Llama-3)" />
            </div>

            <AnimatePresence>
              {step === 4 && processVoice.data && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-lg bg-muted/50 border border-border mt-4 text-sm"
                >
                  <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Output Generated
                  </h4>
                  <div className="space-y-2 text-xs">
                    <p><span className="text-muted-foreground font-semibold">Formal Text:</span> {processVoice.data.formalComplaint}</p>
                    <p><span className="text-muted-foreground font-semibold">Department:</span> {processVoice.data.department}</p>
                    <p><span className="text-muted-foreground font-semibold">Severity:</span> {processVoice.data.severity}</p>
                    <p><span className="text-muted-foreground font-semibold">Confidence:</span> {(processVoice.data.confidenceScore * 100).toFixed(1)}%</p>
                    <div className="flex gap-2 items-center flex-wrap pt-1">
                      <span className="text-muted-foreground font-semibold">Entities:</span>
                      {processVoice.data.entities.map((e, i) => (
                        <Badge key={i} variant="secondary" className="text-[10px] py-0">{e}</Badge>
                      ))}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-4" onClick={reset}>Reset Demo</Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PipelineStep({ active, current, label }: { active: boolean, current: boolean, label: string }) {
  return (
    <div className={`flex items-center gap-3 relative z-10 transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-40'}`}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${current ? 'border-primary bg-background animate-pulse shadow-[0_0_10px_rgba(var(--primary),0.5)]' : active ? 'border-primary bg-primary text-primary-foreground' : 'border-muted bg-background'}`}>
        {active && !current && <CheckCircle2 className="w-3 h-3" />}
        {current && <div className="w-2 h-2 rounded-full bg-primary" />}
      </div>
      <span className={current ? 'text-primary font-medium' : ''}>{label}</span>
    </div>
  );
}
