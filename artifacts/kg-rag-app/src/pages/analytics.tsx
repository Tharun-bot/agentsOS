import { MainLayout } from "@/components/layout/main-layout";
import { 
  useGetAnalyticsOverview, 
  useGetTopDocuments, 
  useGetUserStats, 
  useGetDailyQueries 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity, Database, Users, Search, ShieldAlert, Cpu, Loader2 } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Badge } from "@/components/ui/badge";

export default function Analytics() {
  const { data: overview, isLoading: loadingOverview } = useGetAnalyticsOverview();
  const { data: topDocs, isLoading: loadingDocs } = useGetTopDocuments();
  const { data: userStats, isLoading: loadingUsers } = useGetUserStats();
  const { data: dailyQueries, isLoading: loadingQueries } = useGetDailyQueries();

  const isLoading = loadingOverview || loadingDocs || loadingUsers || loadingQueries;

  return (
    <MainLayout>
      <div className="flex flex-col h-full overflow-hidden bg-background">
        <header className="px-8 py-6 border-b border-border bg-card/50 shrink-0">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
              <Activity className="h-6 w-6 text-primary" />
              System Analytics
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Telemetry and usage metrics across the intelligence platform.
            </p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {/* Top Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-card/50 border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Total Queries</CardTitle>
                      <Search className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-foreground">{overview?.totalQueries.toLocaleString()}</div>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <span className="text-emerald-500 font-medium">+{overview?.queriesThisWeek}</span> this week
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card/50 border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Active Contexts</CardTitle>
                      <Activity className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-foreground">{overview?.totalConversations.toLocaleString()}</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-card/50 border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Documents Cited</CardTitle>
                      <Database className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-foreground">{overview?.uniqueDocumentsCited.toLocaleString()}</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-card/50 border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Operators</CardTitle>
                      <Users className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-foreground">{overview?.totalUsers.toLocaleString()}</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Daily Query Trend */}
                  <Card className="bg-card border-border/60 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold">Query Velocity</CardTitle>
                      <CardDescription>Daily query volume over the last 30 days.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={dailyQueries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                            <XAxis 
                              dataKey="date" 
                              tickFormatter={(val) => val.split('-').slice(1).join('/')} 
                              stroke="hsl(var(--muted-foreground))"
                              fontSize={12}
                              tickLine={false}
                              axisLine={false}
                              dy={10}
                            />
                            <YAxis 
                              stroke="hsl(var(--muted-foreground))"
                              fontSize={12}
                              tickLine={false}
                              axisLine={false}
                              dx={-10}
                            />
                            <RechartsTooltip 
                              contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '6px' }}
                              itemStyle={{ color: 'hsl(var(--foreground))' }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="count" 
                              stroke="hsl(var(--primary))" 
                              strokeWidth={2}
                              fillOpacity={1} 
                              fill="url(#colorCount)" 
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Top Cited Documents */}
                  <Card className="bg-card border-border/60 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold">Top Cited Artifacts</CardTitle>
                      <CardDescription>Most frequently referenced documents by the intelligence engine.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={topDocs} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                            <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis 
                              dataKey="documentTitle" 
                              type="category" 
                              stroke="hsl(var(--muted-foreground))" 
                              fontSize={11} 
                              tickLine={false} 
                              axisLine={false}
                              width={120}
                              tickFormatter={(val) => val.length > 20 ? val.substring(0, 20) + '...' : val}
                            />
                            <RechartsTooltip 
                              cursor={{fill: 'hsl(var(--muted))', opacity: 0.4}}
                              contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '6px' }}
                            />
                            <Bar 
                              dataKey="citationCount" 
                              fill="hsl(var(--primary))" 
                              radius={[0, 4, 4, 0]}
                              barSize={20}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* User Stats Table */}
                <Card className="bg-card border-border/60 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold">Operator Telemetry</CardTitle>
                    <CardDescription>Usage metrics by personnel.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow className="border-border hover:bg-transparent">
                          <TableHead className="font-medium text-muted-foreground">Operator ID</TableHead>
                          <TableHead className="font-medium text-muted-foreground">Clearance</TableHead>
                          <TableHead className="font-medium text-muted-foreground text-right">Queries Executed</TableHead>
                          <TableHead className="font-medium text-muted-foreground text-right">Contexts Initiated</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userStats?.map((stat) => (
                          <TableRow key={stat.userId} className="border-border/50 hover:bg-muted/30">
                            <TableCell className="font-medium text-foreground">{stat.username}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`text-[10px] uppercase tracking-wider inline-flex items-center gap-1 ${
                                stat.role === "Executive" ? "border-amber-500/30 text-amber-500" : "border-blue-400/30 text-blue-400"
                              }`}>
                                {stat.role === "Executive" ? <ShieldAlert className="h-3 w-3" /> : <Cpu className="h-3 w-3" />}
                                {stat.role}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono text-muted-foreground">{stat.queryCount}</TableCell>
                            <TableCell className="text-right font-mono text-muted-foreground">{stat.conversationCount}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
