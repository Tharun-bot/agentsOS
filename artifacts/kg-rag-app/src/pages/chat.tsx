import { useState, useEffect, useRef } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { 
  useListConversations, 
  useCreateConversation, 
  useGetConversation, 
  useDeleteConversation,
  getListConversationsQueryKey,
  getGetConversationQueryKey,
  SendMessageBodyModelPreference
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Plus, MessageSquare, Trash2, Send, Zap, Cpu, Search, Clock, ChevronRight, 
  BookOpen, Loader2, ArrowRight, Database
} from "lucide-react";
import { format } from "date-fns";

type StreamState = {
  content: string;
  sources: any[];
  isStreaming: boolean;
};

export default function Chat() {
  const { token, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeId, setActiveId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [model, setModel] = useState<SendMessageBodyModelPreference>("gemini");
  const [streamState, setStreamState] = useState<StreamState>({ content: "", sources: [], isStreaming: false });
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { data: conversations, isLoading: isLoadingList } = useListConversations();
  const { data: activeConversation, isLoading: isLoadingChat } = useGetConversation(activeId!, { 
    query: { enabled: !!activeId } 
  });
  
  const createMutation = useCreateConversation();
  const deleteMutation = useDeleteConversation();

  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeId) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeConversation?.messages, streamState.content]);

  const handleCreateChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatTitle.trim()) return;
    
    createMutation.mutate({ data: { title: newChatTitle } }, {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
        setActiveId(data.id);
        setNewChatOpen(false);
        setNewChatTitle("");
      }
    });
  };

  const handleDeleteChat = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
        if (activeId === id) {
          setActiveId(null);
        }
      }
    });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeId || streamState.isStreaming) return;

    const userMessage = input;
    setInput("");
    
    // Optimistic update
    const previousConv = queryClient.getQueryData<any>(getGetConversationQueryKey(activeId));
    if (previousConv) {
      queryClient.setQueryData(getGetConversationQueryKey(activeId), {
        ...previousConv,
        messages: [
          ...previousConv.messages,
          { id: Date.now(), role: "user", content: userMessage, createdAt: new Date().toISOString() }
        ]
      });
    }

    setStreamState({ content: "", sources: [], isStreaming: true });

    try {
      const response = await fetch(`/api/chat/conversations/${activeId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          content: userMessage,
          modelPreference: model
        })
      });

      if (!response.ok) throw new Error("Failed to send message");
      
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader available");
      
      const decoder = new TextDecoder();
      let streamContent = "";
      
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                streamContent += data.content;
                setStreamState(prev => ({ ...prev, content: streamContent }));
              }
              if (data.done) {
                setStreamState(prev => ({ ...prev, isStreaming: false, sources: data.sources || [] }));
                queryClient.invalidateQueries({ queryKey: getGetConversationQueryKey(activeId) });
              }
            } catch (e) {
              console.error("Error parsing SSE data", e);
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
      setStreamState(prev => ({ ...prev, isStreaming: false }));
      toast({ title: "Error", description: "Failed to send message.", variant: "destructive" });
      queryClient.invalidateQueries({ queryKey: getGetConversationQueryKey(activeId) });
    }
  };

  return (
    <MainLayout>
      <div className="flex h-full w-full">
        {/* Chat Sidebar */}
        <div className="w-72 border-r border-border bg-card flex flex-col shrink-0">
          <div className="p-4 border-b border-border shrink-0">
            <Dialog open={newChatOpen} onOpenChange={setNewChatOpen}>
              <DialogTrigger asChild>
                <Button className="w-full justify-start gap-2" variant="outline">
                  <Plus className="h-4 w-4" />
                  New Intelligence Query
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <form onSubmit={handleCreateChat}>
                  <DialogHeader>
                    <DialogTitle>New Query Thread</DialogTitle>
                    <DialogDescription>
                      Initialize a new knowledge graph retrieval context.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4">
                    <Input 
                      placeholder="Query subject or title..." 
                      value={newChatTitle}
                      onChange={(e) => setNewChatTitle(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={!newChatTitle.trim() || createMutation.isPending}>
                      {createMutation.isPending ? "Initializing..." : "Initialize Context"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {isLoadingList ? (
                <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center">
                  <Loader2 className="h-5 w-5 animate-spin mb-2" />
                  Loading contexts...
                </div>
              ) : conversations?.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No active contexts.
                </div>
              ) : (
                conversations?.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setActiveId(conv.id)}
                    className={`w-full text-left flex items-start gap-3 p-3 rounded-md transition-colors group ${
                      activeId === conv.id 
                        ? "bg-secondary text-secondary-foreground" 
                        : "hover:bg-secondary/50 text-muted-foreground"
                    }`}
                  >
                    <MessageSquare className={`h-4 w-4 mt-0.5 shrink-0 ${activeId === conv.id ? "text-primary" : ""}`} />
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="text-sm font-medium truncate mb-1">
                        {conv.title}
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground gap-2">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(conv.updatedAt), "MMM d")}
                        </span>
                        <span>•</span>
                        <span>{conv.messageCount} msgs</span>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className={`h-6 w-6 opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/10 shrink-0 ${activeId === conv.id ? "opacity-100" : ""}`}
                      onClick={(e) => handleDeleteChat(conv.id, e)}
                      title="Terminate Context"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-background relative">
          {/* Header */}
          <header className="h-14 border-b border-border flex items-center justify-between px-6 shrink-0 bg-card/50 backdrop-blur-sm z-10">
            <div className="flex items-center gap-3">
              <h2 className="font-medium">
                {activeConversation?.title || "Select a context"}
              </h2>
            </div>
            
            <div className="flex items-center gap-3">
              <Select value={model} onValueChange={(v: SendMessageBodyModelPreference) => setModel(v)}>
                <SelectTrigger className="w-[180px] h-9 bg-background">
                  <SelectValue placeholder="Select Engine" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gemini">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-primary" />
                      <span>Gemini 3.1 Pro</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="llama">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-emerald-500" />
                      <span>Local Llama 7B</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </header>

          {/* Messages */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-6"
          >
            {!activeId ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground max-w-md mx-auto">
                <div className="h-16 w-16 bg-secondary rounded-full flex items-center justify-center mb-6">
                  <Search className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">KG-RAG Intelligence Interface</h3>
                <p className="text-sm">Select an existing context from the sidebar or initialize a new query thread to begin knowledge extraction.</p>
              </div>
            ) : isLoadingChat ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {activeConversation?.messages.map((msg, idx) => (
                  <div key={msg.id || idx} className={`flex gap-4 max-w-4xl mx-auto ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                    <Avatar className={`h-8 w-8 shrink-0 ${msg.role === "assistant" ? "bg-primary/10 border border-primary/20 text-primary" : "bg-secondary"}`}>
                      <AvatarFallback className="bg-transparent">
                        {msg.role === "user" ? user?.username?.slice(0, 2).toUpperCase() : <Database className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className={`flex flex-col gap-2 min-w-0 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                      <div className={`px-4 py-3 rounded-lg text-sm whitespace-pre-wrap break-words ${
                        msg.role === "user" 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-card border border-border text-card-foreground shadow-sm"
                      }`}>
                        {msg.content}
                      </div>
                      
                      {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2 w-full space-y-2">
                          <div className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
                            <BookOpen className="h-3 w-3" />
                            Cited Sources ({msg.sources.length})
                          </div>
                          <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {msg.sources.map((src: any, sIdx: number) => (
                              <Card key={sIdx} className="bg-secondary/30 border-border/50 shadow-none hover:bg-secondary/50 transition-colors">
                                <CardContent className="p-3 text-xs flex flex-col gap-1.5">
                                  <div className="font-medium text-foreground flex items-center justify-between">
                                    <span className="truncate pr-2">{src.documentTitle}</span>
                                    <Badge variant="outline" className="text-[10px] h-4 px-1 shrink-0 font-mono">
                                      {(src.relevanceScore * 100).toFixed(0)}%
                                    </Badge>
                                  </div>
                                  <p className="text-muted-foreground line-clamp-3 text-[11px] leading-relaxed">
                                    "{src.excerpt}"
                                  </p>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {streamState.isStreaming && (
                  <div className="flex gap-4 max-w-4xl mx-auto">
                    <Avatar className="h-8 w-8 shrink-0 bg-primary/10 border border-primary/20 text-primary">
                      <AvatarFallback className="bg-transparent">
                        <Database className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex flex-col gap-2 min-w-0 items-start w-full">
                      <div className="px-4 py-3 rounded-lg text-sm whitespace-pre-wrap break-words bg-card border border-border text-card-foreground shadow-sm w-full">
                        {streamState.content}
                        <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-primary animate-pulse" />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Input Area */}
          {activeId && (
            <div className="p-4 bg-background border-t border-border shrink-0">
              <div className="max-w-4xl mx-auto relative flex items-center">
                <form onSubmit={handleSendMessage} className="w-full flex items-center gap-2">
                  <Input 
                    placeholder="Enter query parameters..." 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={streamState.isStreaming}
                    className="h-12 bg-card border-border shadow-sm pr-12 text-base"
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    disabled={!input.trim() || streamState.isStreaming}
                    className="absolute right-1.5 h-9 w-9 rounded-md"
                  >
                    {streamState.isStreaming ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </Button>
                </form>
              </div>
              <div className="text-center mt-2">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-mono">
                  Enterprise Knowledge Graph Retrieval System • Confidential
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
