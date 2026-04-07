import { ShieldAlert, BookOpen, Layers, Target, Activity, FileText, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function Research() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-12 pb-24">
      <div className="flex items-center gap-3 text-primary mb-8">
        <BookOpen className="w-8 h-8" />
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Research & Methodology</h1>
      </div>
      
      <p className="text-xl text-muted-foreground max-w-3xl mb-16 leading-relaxed">
        Comprehensive technical documentation and evaluation metrics for the NagarVaani and AquaSentinel systems.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* NagarVaani Paper */}
        <div className="space-y-8">
          <div className="pb-4 border-b border-border">
            <div className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary mb-4 uppercase tracking-wider">
              System I
            </div>
            <h2 className="text-2xl font-bold mb-2">NagarVaani: Multilingual Civic Intelligence</h2>
            <p className="text-muted-foreground">Overcoming dialectal and formal language barriers in Indian civic administration through cascaded speech-text generation.</p>
          </div>

          <div className="space-y-6">
            <section>
              <h3 className="text-lg font-semibold mb-3 flex items-center text-foreground">
                <Layers className="w-5 h-5 mr-2 text-primary" /> Architecture
              </h3>
              <div className="bg-card border border-border p-6 rounded-lg font-mono text-sm space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground"><span className="text-primary font-bold">Input:</span> Raw Audio (12 Indic Languages)</div>
                <div className="pl-4 border-l-2 border-primary/30 py-2 my-2 space-y-3">
                  <div className="bg-background border border-border p-3 rounded">
                    <span className="text-foreground font-semibold">T1. Speech-to-Text:</span> IndicWav2Vec-large fine-tuned on IndicGriev-12
                  </div>
                  <div className="bg-background border border-border p-3 rounded">
                    <span className="text-foreground font-semibold">T2. Classification:</span> IndicBERT-v2 (Zero-shot intent routing)
                  </div>
                  <div className="bg-background border border-border p-3 rounded">
                    <span className="text-foreground font-semibold">T3. Formal Generation:</span> Llama-3-8B-Instruct with LoRA (Hallucination Mitigation)
                  </div>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground"><span className="text-primary font-bold">Output:</span> Formal English Complaint + Metadata</div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3 flex items-center text-foreground">
                <Target className="w-5 h-5 mr-2 text-primary" /> Evaluation Metrics
              </h3>
              <div className="overflow-hidden border border-border rounded-lg bg-card">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Metric</th>
                      <th className="px-4 py-3 font-medium">Value</th>
                      <th className="px-4 py-3 font-medium">Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="px-4 py-3 font-medium">WER / CER</td>
                      <td className="px-4 py-3 text-primary font-semibold">14.2% / 6.8%</td>
                      <td className="px-4 py-3 text-muted-foreground">Average across 12 languages</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">F1-Macro (Intent)</td>
                      <td className="px-4 py-3 text-primary font-semibold">0.89</td>
                      <td className="px-4 py-3 text-muted-foreground">52 department categories</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">BLEU-4 / ROUGE-L</td>
                      <td className="px-4 py-3 text-primary font-semibold">42.1 / 68.4</td>
                      <td className="px-4 py-3 text-muted-foreground">Formal translation quality</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Entity Preservation (EPR)</td>
                      <td className="px-4 py-3 text-primary font-semibold">96.5%</td>
                      <td className="px-4 py-3 text-muted-foreground">Crucial for location/names</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Task Completion (TCR)</td>
                      <td className="px-4 py-3 text-primary font-semibold">92.1%</td>
                      <td className="px-4 py-3 text-muted-foreground">End-to-end success rate</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3 flex items-center text-foreground">
                <FileText className="w-5 h-5 mr-2 text-primary" /> Key Dataset: IndicGriev-12
              </h3>
              <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                A novel corpus of 140,000 parallel audio-text pairs simulating distressed citizen grievances across 12 official Indian languages, annotated with exact entities, locations, and severities.
              </p>
              <Link href="/nagarvaani" className="text-sm font-medium text-primary hover:underline flex items-center">
                View System Dashboard <Activity className="w-4 h-4 ml-1" />
              </Link>
            </section>
          </div>
        </div>

        {/* AquaSentinel Paper */}
        <div className="space-y-8">
          <div className="pb-4 border-b border-border">
            <div className="inline-flex items-center rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-semibold text-teal-400 mb-4 uppercase tracking-wider">
              System II
            </div>
            <h2 className="text-2xl font-bold mb-2">AquaSentinel: Predictive Telemetry</h2>
            <p className="text-muted-foreground">Fusing InSAR satellite subsidence data with sparse ground sensors for high-resolution predictive modeling of urban aquifer collapse.</p>
          </div>

          <div className="space-y-6">
            <section>
              <h3 className="text-lg font-semibold mb-3 flex items-center text-foreground">
                <Layers className="w-5 h-5 mr-2 text-teal-500" /> Architecture
              </h3>
              <div className="bg-card border border-border p-6 rounded-lg font-mono text-sm space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground"><span className="text-teal-400 font-bold">Input:</span> Sentinel-1 InSAR + Ground Wells</div>
                <div className="pl-4 border-l-2 border-teal-500/30 py-2 my-2 space-y-3">
                  <div className="bg-background border border-border p-3 rounded">
                    <span className="text-foreground font-semibold">T1. Spatial Fusion:</span> Kriging-based interpolation to map sparse wells to 10m InSAR grids
                  </div>
                  <div className="bg-background border border-border p-3 rounded">
                    <span className="text-foreground font-semibold">T2. Spatiotemporal ML:</span> Convolutional LSTM (ConvLSTM) networks
                  </div>
                  <div className="bg-background border border-border p-3 rounded">
                    <span className="text-foreground font-semibold">T3. Risk Engine:</span> Hazard probability modeling (Day Zero estimation)
                  </div>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground"><span className="text-teal-400 font-bold">Output:</span> Ward-level Depletion Forecasts</div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3 flex items-center text-foreground">
                <Target className="w-5 h-5 mr-2 text-teal-500" /> Evaluation Metrics
              </h3>
              <div className="overflow-hidden border border-border rounded-lg bg-card">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Metric</th>
                      <th className="px-4 py-3 font-medium">Value</th>
                      <th className="px-4 py-3 font-medium">Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="px-4 py-3 font-medium">Mean Absolute Error (MAE)</td>
                      <td className="px-4 py-3 text-teal-400 font-semibold">0.42m</td>
                      <td className="px-4 py-3 text-muted-foreground">Predicted depth error</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Root Mean Square Error</td>
                      <td className="px-4 py-3 text-teal-400 font-semibold">0.68m</td>
                      <td className="px-4 py-3 text-muted-foreground">Penalizes large deviations</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Nash-Sutcliffe Efficiency</td>
                      <td className="px-4 py-3 text-teal-400 font-semibold">0.86</td>
                      <td className="px-4 py-3 text-muted-foreground">1.0 is perfect prediction</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Prediction Horizon</td>
                      <td className="px-4 py-3 text-teal-400 font-semibold">12-24 Months</td>
                      <td className="px-4 py-3 text-muted-foreground">High confidence window</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Critical Recall</td>
                      <td className="px-4 py-3 text-teal-400 font-semibold">94.3%</td>
                      <td className="px-4 py-3 text-muted-foreground">Detection of true crises</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3 flex items-center text-foreground">
                <CheckCircle2 className="w-5 h-5 mr-2 text-teal-500" /> Intervention Engine
              </h3>
              <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                Translates predictive outputs into actionable policy. Identifies optimal recharge zones and mandates localized water rationing before permanent aquifer collapse (subsidence-induced porosity loss).
              </p>
              <Link href="/aquasentinel" className="text-sm font-medium text-teal-400 hover:underline flex items-center">
                View System Dashboard <Activity className="w-4 h-4 ml-1" />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
