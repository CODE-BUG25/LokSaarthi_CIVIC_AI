import { useState } from "react";
import { Link } from "wouter";
import { useListGrievances, useUpdateGrievanceStatus, useCreateGrievance } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Filter, MoreHorizontal, FileText, CheckCircle, XCircle, AlertTriangle, ArrowLeft, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListGrievancesQueryKey } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const LANGUAGES = [
  "Hindi", "Bengali", "Telugu", "Marathi", "Tamil", "Gujarati", "Kannada", "Malayalam", "Odia", "Punjabi", "Assamese", "Bhojpuri"
];

export default function GrievancesManagement() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: grievances, isLoading } = useListGrievances(
    { 
      status: statusFilter !== "all" ? statusFilter : undefined,
      severity: severityFilter !== "all" ? severityFilter : undefined
    }, 
    { query: { queryKey: getListGrievancesQueryKey({ status: statusFilter !== "all" ? statusFilter : undefined, severity: severityFilter !== "all" ? severityFilter : undefined }) } }
  );

  const updateStatus = useUpdateGrievanceStatus();
  const createGrievance = useCreateGrievance();

  const handleUpdateStatus = (id: number, status: 'pending' | 'under_review' | 'resolved' | 'rejected') => {
    updateStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          toast.success("Status updated successfully");
          queryClient.invalidateQueries({ queryKey: getListGrievancesQueryKey() });
        },
        onError: () => toast.error("Failed to update status")
      }
    );
  };

  const filteredGrievances = grievances?.filter(g => 
    search === "" || 
    g.citizenName.toLowerCase().includes(search.toLowerCase()) ||
    g.originalText.toLowerCase().includes(search.toLowerCase()) ||
    (g.formalComplaint && g.formalComplaint.toLowerCase().includes(search.toLowerCase()))
  );

  const CreateForm = () => {
    const [name, setName] = useState("");
    const [lang, setLang] = useState("");
    const [text, setText] = useState("");
    const [location, setLocation] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!name || !lang || !text || !location) {
        toast.error("Please fill in all fields");
        return;
      }
      createGrievance.mutate(
        { data: { citizenName: name, language: lang, originalText: text, location } },
        {
          onSuccess: () => {
            toast.success("Grievance created successfully");
            queryClient.invalidateQueries({ queryKey: getListGrievancesQueryKey() });
            setIsCreateOpen(false);
          },
          onError: () => toast.error("Failed to create grievance")
        }
      );
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4 py-4">
        <div className="space-y-2">
          <Label>Citizen Name</Label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Name" required />
        </div>
        <div className="space-y-2">
          <Label>Language</Label>
          <Select value={lang} onValueChange={setLang} required>
            <SelectTrigger>
              <SelectValue placeholder="Select Language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Location</Label>
          <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Ward, City" required />
        </div>
        <div className="space-y-2">
          <Label>Original Complaint Text</Label>
          <Textarea value={text} onChange={e => setText(e.target.value)} placeholder="Complaint text..." required />
        </div>
        <Button type="submit" className="w-full" disabled={createGrievance.isPending}>
          {createGrievance.isPending ? "Creating..." : "Create Grievance"}
        </Button>
      </form>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
      <div className="flex justify-between items-start">
        <div>
          <Link href="/nagarvaani" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4 w-fit">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Grievance Database</h1>
          <p className="text-muted-foreground mt-1">Manage and review processed civic grievances</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" /> New Grievance
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Manual Entry</DialogTitle>
              <DialogDescription>Add a new grievance manually to the system.</DialogDescription>
            </DialogHeader>
            <CreateForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-border">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search citizen, text..." 
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-4 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[150px] bg-background">
              <div className="flex items-center gap-2"><Filter className="w-3 h-3" /> <SelectValue placeholder="Status" /></div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="under_review">Under Review</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-full sm:w-[150px] bg-background">
              <div className="flex items-center gap-2"><AlertTriangle className="w-3 h-3" /> <SelectValue placeholder="Severity" /></div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border border-border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Citizen</TableHead>
              <TableHead>Issue / Complaint</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /><Skeleton className="h-3 w-16 mt-1" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[250px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 rounded-md ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredGrievances?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  No grievances found matching filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredGrievances?.map(g => (
                <TableRow key={g.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">#{g.id}</TableCell>
                  <TableCell>
                    <div className="font-medium text-sm">{g.citizenName}</div>
                    <div className="text-xs text-muted-foreground">{g.language}</div>
                  </TableCell>
                  <TableCell className="max-w-md">
                    <div className="text-sm font-medium truncate">{g.formalComplaint || g.originalText}</div>
                    <div className="text-xs text-muted-foreground truncate mt-0.5">{g.issueCategory} • {g.location || 'No location'}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[10px] font-normal">{g.department}</Badge>
                  </TableCell>
                  <TableCell>
                    <SeverityBadge severity={g.severity} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={g.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleUpdateStatus(g.id, 'under_review')}>
                          <AlertTriangle className="w-4 h-4 mr-2" /> Mark Under Review
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(g.id, 'resolved')}>
                          <CheckCircle className="w-4 h-4 mr-2 text-green-500" /> Mark Resolved
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(g.id, 'rejected')}>
                          <XCircle className="w-4 h-4 mr-2 text-red-500" /> Reject
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <Dialog>
                          <DialogTrigger asChild>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                              <FileText className="w-4 h-4 mr-2" /> View Details
                            </DropdownMenuItem>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Grievance #{g.id}</DialogTitle>
                              <DialogDescription>Full record details</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Citizen</h4>
                                  <p className="text-sm">{g.citizenName}</p>
                                </div>
                                <div>
                                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Location</h4>
                                  <p className="text-sm">{g.location || 'Not specified'}</p>
                                </div>
                              </div>
                              <div className="bg-muted/30 p-3 rounded-lg border border-border">
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-2">Original Input ({g.language})</h4>
                                <p className="text-sm">{g.originalText}</p>
                              </div>
                              <div className="bg-primary/5 p-3 rounded-lg border border-primary/20">
                                <h4 className="text-xs font-semibold text-primary uppercase mb-2 flex justify-between">
                                  <span>Formal Output</span>
                                  <span>Conf: {(g.confidenceScore! * 100).toFixed(1)}%</span>
                                </h4>
                                <p className="text-sm font-medium">{g.formalComplaint}</p>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  switch (severity) {
    case 'critical': return <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 text-[10px] hover:bg-destructive/10">Critical</Badge>;
    case 'medium': return <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px]">Medium</Badge>;
    default: return <Badge variant="outline" className="bg-muted text-muted-foreground text-[10px]">Low</Badge>;
  }
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'resolved': return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 text-[10px] flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Resolved</Badge>;
    case 'under_review': return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px] flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Reviewing</Badge>;
    case 'rejected': return <Badge variant="outline" className="bg-muted text-muted-foreground text-[10px] flex items-center gap-1"><XCircle className="w-3 h-3" /> Rejected</Badge>;
    default: return <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20 text-[10px]">Pending</Badge>;
  }
}
