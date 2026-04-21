import { MainLayout } from "@/components/layout/main-layout";
import { useListDocuments } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Filter, FileText, ShieldAlert, Cpu, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/auth";

export default function Documents() {
  const { data: documents, isLoading } = useListDocuments();
  const [search, setSearch] = useState("");
  const { user } = useAuth();

  const filteredDocs = documents?.filter(doc => 
    doc.title.toLowerCase().includes(search.toLowerCase()) ||
    doc.summary.toLowerCase().includes(search.toLowerCase()) ||
    doc.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <MainLayout>
      <div className="flex flex-col h-full overflow-hidden">
        <header className="px-8 py-6 border-b border-border bg-card/50 shrink-0">
          <div className="flex items-center justify-between max-w-6xl mx-auto">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Knowledge Library</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Browse documents accessible to your clearance level ({user?.role}).
              </p>
            </div>
            
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Filter index..." 
                className="pl-9 bg-background"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-background">
          <div className="max-w-6xl mx-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
                <p>Retrieving document index...</p>
              </div>
            ) : filteredDocs?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground text-center">
                <FileText className="h-12 w-12 mb-4 opacity-20" />
                <p className="text-lg font-medium">No records found</p>
                <p className="text-sm">Adjust your filter parameters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDocs?.map((doc) => (
                  <Card key={doc.id} className="flex flex-col bg-card/50 hover:bg-card transition-colors border-border/60 hover:border-border shadow-sm">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start gap-4 mb-2">
                        <Badge variant="secondary" className="bg-secondary/50 text-xs font-medium rounded-sm">
                          {doc.category}
                        </Badge>
                        <Badge variant="outline" className={`text-[10px] uppercase tracking-wider flex items-center gap-1 ${
                          doc.roleRequired === "Executive" ? "border-amber-500/30 text-amber-500" : "border-blue-400/30 text-blue-400"
                        }`}>
                          {doc.roleRequired === "Executive" ? <ShieldAlert className="h-3 w-3" /> : <Cpu className="h-3 w-3" />}
                          {doc.roleRequired}
                        </Badge>
                      </div>
                      <CardTitle className="text-base leading-tight line-clamp-2">{doc.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                        {doc.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-auto pt-4 border-t border-border/40">
                        {doc.tags.map(tag => (
                          <span key={tag} className="text-[10px] font-mono bg-background px-1.5 py-0.5 rounded text-muted-foreground border border-border">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
