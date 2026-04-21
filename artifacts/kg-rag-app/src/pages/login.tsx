import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useLocation } from "wouter";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Database, ShieldAlert, Cpu } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Executive" | "Junior_Dev">("Executive");

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(
      { data: { username, password } },
      {
        onSuccess: (data) => {
          login(data.token, data.user);
          toast({ title: "Authentication successful", description: "Welcome back to KG-RAG Console." });
          setLocation("/chat");
        },
        onError: (error) => {
          toast({ 
            title: "Authentication failed", 
            description: error.data?.error || "Invalid credentials",
            variant: "destructive"
          });
        }
      }
    );
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(
      { data: { username, password, role } },
      {
        onSuccess: (data) => {
          login(data.token, data.user);
          toast({ title: "Registration successful", description: "Account created." });
          setLocation("/chat");
        },
        onError: (error) => {
          toast({ 
            title: "Registration failed", 
            description: error.data?.error || "Unable to create account",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[30%] h-[30%] rounded-full bg-blue-500/5 blur-[100px]" />
        <div className="absolute top-[40%] right-[20%] w-[20%] h-[20%] rounded-full bg-indigo-500/5 blur-[80px]" />
      </div>

      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 border border-primary/20">
            <Database className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">KG-RAG Console</h1>
          <p className="text-sm text-muted-foreground mt-2">Enterprise Knowledge Graph Retrieval</p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4 bg-muted/50 border border-border">
            <TabsTrigger value="login">Authenticate</TabsTrigger>
            <TabsTrigger value="register">Provision Access</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <Card className="border-border bg-card/50 backdrop-blur-sm shadow-xl">
              <form onSubmit={handleLogin}>
                <CardHeader>
                  <CardTitle className="text-lg">Secure Login</CardTitle>
                  <CardDescription>Enter your credentials to access the intelligence platform.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-username">Operator ID</Label>
                    <Input 
                      id="login-username" 
                      placeholder="Enter username" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Passphrase</Label>
                    <Input 
                      id="login-password" 
                      type="password" 
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="bg-background"
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                    {loginMutation.isPending ? "Authenticating..." : "Initialize Session"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
          
          <TabsContent value="register">
            <Card className="border-border bg-card/50 backdrop-blur-sm shadow-xl">
              <form onSubmit={handleRegister}>
                <CardHeader>
                  <CardTitle className="text-lg">Request Access</CardTitle>
                  <CardDescription>Provision a new operator profile with clearance level.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-username">Operator ID</Label>
                    <Input 
                      id="reg-username" 
                      placeholder="Enter username" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Passphrase</Label>
                    <Input 
                      id="reg-password" 
                      type="password" 
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-role">Clearance Level</Label>
                    <Select value={role} onValueChange={(v: "Executive" | "Junior_Dev") => setRole(v)}>
                      <SelectTrigger id="reg-role" className="bg-background">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Executive">
                          <div className="flex items-center gap-2">
                            <ShieldAlert className="h-4 w-4 text-amber-500" />
                            <span>Executive</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="Junior_Dev">
                          <div className="flex items-center gap-2">
                            <Cpu className="h-4 w-4 text-blue-400" />
                            <span>Junior Developer</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
                    {registerMutation.isPending ? "Provisioning..." : "Request Access"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
