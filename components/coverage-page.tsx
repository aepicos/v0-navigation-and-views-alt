"use client";

import { useState } from "react";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  Columns3,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useSavedViews } from "@/lib/saved-views-context";
import { PageHeader } from "@/components/page-header";

const tabs = ["All", "High Coverage", "Low Coverage", "Critical"];

const coverageData = [
  { id: 1, name: "auth-service", type: "Service", coverage: 94, lines: 1250, covered: 1175, status: "excellent", trend: "up", lastUpdated: "2 hours ago" },
  { id: 2, name: "payment-gateway", type: "Service", coverage: 87, lines: 890, covered: 774, status: "good", trend: "up", lastUpdated: "5 hours ago" },
  { id: 3, name: "user-management", type: "Module", coverage: 72, lines: 2100, covered: 1512, status: "needs-work", trend: "down", lastUpdated: "1 day ago" },
  { id: 4, name: "notification-service", type: "Service", coverage: 45, lines: 560, covered: 252, status: "critical", trend: "down", lastUpdated: "3 days ago" },
  { id: 5, name: "data-analytics", type: "Module", coverage: 91, lines: 3400, covered: 3094, status: "excellent", trend: "stable", lastUpdated: "6 hours ago" },
  { id: 6, name: "api-gateway", type: "Service", coverage: 68, lines: 1800, covered: 1224, status: "needs-work", trend: "up", lastUpdated: "12 hours ago" },
  { id: 7, name: "search-engine", type: "Module", coverage: 82, lines: 950, covered: 779, status: "good", trend: "stable", lastUpdated: "1 day ago" },
  { id: 8, name: "cache-layer", type: "Service", coverage: 38, lines: 420, covered: 160, status: "critical", trend: "down", lastUpdated: "5 days ago" },
  { id: 9, name: "file-storage", type: "Module", coverage: 76, lines: 680, covered: 517, status: "needs-work", trend: "up", lastUpdated: "8 hours ago" },
  { id: 10, name: "logging-service", type: "Service", coverage: 89, lines: 340, covered: 303, status: "good", trend: "stable", lastUpdated: "4 hours ago" },
];

function CoverageBadge({ coverage }: { coverage: number }) {
  let config = "text-muted-foreground bg-muted";
  
  if (coverage >= 90) {
    config = "text-green-600 bg-green-50 border-green-200";
  } else if (coverage >= 75) {
    config = "text-blue-600 bg-blue-50 border-blue-200";
  } else if (coverage >= 50) {
    config = "text-yellow-600 bg-yellow-50 border-yellow-200";
  } else {
    config = "text-red-600 bg-red-50 border-red-200";
  }

  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border", config)}>
      {coverage}%
    </span>
  );
}

function StatusIcon({ status }: { status: string }) {
  const icons = {
    excellent: <ShieldCheck className="w-4 h-4 text-green-600" />,
    good: <Shield className="w-4 h-4 text-blue-600" />,
    "needs-work": <ShieldAlert className="w-4 h-4 text-yellow-600" />,
    critical: <ShieldX className="w-4 h-4 text-red-600" />,
  };
  return icons[status as keyof typeof icons] || <Shield className="w-4 h-4 text-muted-foreground" />;
}

function TrendIndicator({ trend }: { trend: string }) {
  if (trend === "up") {
    return <TrendingUp className="w-4 h-4 text-green-600" />;
  } else if (trend === "down") {
    return <TrendingDown className="w-4 h-4 text-red-600" />;
  }
  return <span className="w-4 h-4 inline-block text-center text-muted-foreground">-</span>;
}

export function CoveragePage() {
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [isModified, setIsModified] = useState(false);

  const { selectedViewId, savedViews, selectView, createView, updateView } = useSavedViews();
  const selectedView = savedViews.find((v) => v.id === selectedViewId);

  const filteredData = coverageData.filter((item) => {
    let matchesTab = activeTab === "All";
    if (activeTab === "High Coverage") matchesTab = item.coverage >= 80;
    if (activeTab === "Low Coverage") matchesTab = item.coverage < 50;
    if (activeTab === "Critical") matchesTab = item.status === "critical";
    
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleSelectAll = (checked: boolean) => {
    setSelectedRows(checked ? filteredData.map((d) => d.id) : []);
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    setSelectedRows((prev) => (checked ? [...prev, id] : prev.filter((r) => r !== id)));
  };

  const handleSave = () => {
    if (selectedView) {
      updateView(selectedView.id, { tab: activeTab, search: searchQuery });
      setIsModified(false);
    }
  };

  const handleCreateView = (data: { name: string; permission: any; addToFavorites: boolean }) => {
    const newView = createView({
      name: data.name,
      page: "Coverage",
      tab: activeTab,
      isFavorite: data.addToFavorites,
      permission: data.permission,
      filters: [],
      search: searchQuery,
      columns: [],
      groupBy: null,
    });
    selectView(newView.id);
    setIsModified(false);
  };

  const avgCoverage = Math.round(coverageData.reduce((acc, d) => acc + d.coverage, 0) / coverageData.length);
  const excellentCount = coverageData.filter(d => d.status === "excellent").length;
  const criticalCount = coverageData.filter(d => d.status === "critical").length;
  const totalLines = coverageData.reduce((acc, d) => acc + d.lines, 0);

  return (
    <main className="flex-1 flex flex-col overflow-hidden bg-background">
      <PageHeader
        icon={<Shield className="w-5 h-5" />}
        pageName="Coverage"
        pageKey="Coverage"
        isModified={isModified}
        onSave={handleSave}
        onCreateView={handleCreateView}
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 px-6 pt-4 border-b" style={{ borderColor: "var(--border)" }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-3 py-2 text-sm font-medium transition-colors border-b-2 -mb-px",
              activeTab === tab
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 px-6 py-3 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="sm">
          <SlidersHorizontal className="w-4 h-4 mr-2" />
          Filters
        </Button>
        <Button variant="outline" size="sm">
          <Columns3 className="w-4 h-4 mr-2" />
          Columns
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 px-6 py-4">
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold text-foreground">{avgCoverage}%</div>
          <div className="text-sm text-muted-foreground">Average Coverage</div>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <div className="text-2xl font-bold text-green-600">{excellentCount}</div>
          </div>
          <div className="text-sm text-muted-foreground">Excellent Coverage</div>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2">
            <ShieldX className="w-5 h-5 text-red-600" />
            <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
          </div>
          <div className="text-sm text-muted-foreground">Critical</div>
        </div>
        <div className="p-4 rounded-lg border bg-card">
          <div className="text-2xl font-bold text-foreground">{totalLines.toLocaleString()}</div>
          <div className="text-sm text-muted-foreground">Total Lines</div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto px-6 pb-6">
        <div className="rounded-lg border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={selectedRows.length === filteredData.length && filteredData.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Module</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Coverage</TableHead>
                <TableHead>Lines</TableHead>
                <TableHead>Covered</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Trend</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((row) => (
                <TableRow key={row.id} className={cn(selectedRows.includes(row.id) && "bg-accent/50")}>
                  <TableCell>
                    <Checkbox
                      checked={selectedRows.includes(row.id)}
                      onCheckedChange={(checked) => handleSelectRow(row.id, !!checked)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{row.type}</TableCell>
                  <TableCell><CoverageBadge coverage={row.coverage} /></TableCell>
                  <TableCell className="font-mono text-sm">{row.lines.toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">{row.covered.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={row.status} />
                      <span className="text-sm capitalize">{row.status.replace("-", " ")}</span>
                    </div>
                  </TableCell>
                  <TableCell><TrendIndicator trend={row.trend} /></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{row.lastUpdated}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </main>
  );
}
