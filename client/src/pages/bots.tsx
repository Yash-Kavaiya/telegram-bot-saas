import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { Bot, Plus, Trash2, Power, PowerOff, ExternalLink, Copy, Check, Eye, EyeOff } from "lucide-react";
import { SiTelegram } from "react-icons/si";
import type { Bot as BotType } from "@shared/schema";

export default function BotsPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [botName, setBotName] = useState("");
  const [botToken, setBotToken] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [visibleTokens, setVisibleTokens] = useState<Set<number>>(new Set());

  const { data: bots, isLoading } = useQuery<BotType[]>({
    queryKey: ["/api/bots"],
  });

  const createBot = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/bots", { name: botName, token: botToken });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setDialogOpen(false);
      setBotName("");
      setBotToken("");
      toast({ title: "Bot created", description: "Your Telegram bot has been connected successfully." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const toggleBot = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const res = await apiRequest("PATCH", `/api/bots/${id}`, { isActive: !isActive });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteBot = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/bots/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Bot deleted", description: "The bot has been removed." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const copyToken = (id: number, token: string) => {
    navigator.clipboard.writeText(token);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleTokenVisibility = (id: number) => {
    setVisibleTokens((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const maskToken = (token: string) => {
    if (token.length <= 10) return "****";
    return token.slice(0, 6) + "****" + token.slice(-4);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-bots-title">My Bots</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your Telegram bot connections</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-bot">
              <Plus className="h-4 w-4 mr-2" />
              Add Bot
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Connect Telegram Bot</DialogTitle>
              <DialogDescription>
                Enter your bot token from @BotFather on Telegram.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="bot-name">Bot Name</Label>
                <Input
                  id="bot-name"
                  placeholder="My Support Bot"
                  value={botName}
                  onChange={(e) => setBotName(e.target.value)}
                  data-testid="input-bot-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bot-token">Bot Token</Label>
                <Input
                  id="bot-token"
                  placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyz"
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                  data-testid="input-bot-token"
                />
                <p className="text-xs text-muted-foreground">
                  Get your token from{" "}
                  <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    @BotFather
                  </a>
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button
                onClick={() => createBot.mutate()}
                disabled={!botName.trim() || !botToken.trim() || createBot.isPending}
                data-testid="button-submit-bot"
              >
                {createBot.isPending ? "Connecting..." : "Connect Bot"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-md" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !bots || bots.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <SiTelegram className="h-8 w-8 text-primary" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-semibold text-lg">No bots connected</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Connect your first Telegram bot to get started. You'll need a bot token from @BotFather.
              </p>
            </div>
            <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-bot">
              <Plus className="h-4 w-4 mr-2" />
              Connect Your First Bot
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {bots.map((bot) => (
            <Card key={bot.id} data-testid={`card-bot-detail-${bot.id}`}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{bot.name}</h3>
                      <Badge variant={bot.isActive ? "default" : "secondary"}>
                        {bot.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      {bot.username && (
                        <a
                          href={`https://t.me/${bot.username}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary"
                        >
                          @{bot.username} <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-xs">
                          {visibleTokens.has(bot.id) ? bot.token : maskToken(bot.token)}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => toggleTokenVisibility(bot.id)}
                          data-testid={`button-toggle-token-${bot.id}`}
                        >
                          {visibleTokens.has(bot.id) ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => copyToken(bot.id, bot.token)}
                          data-testid={`button-copy-token-${bot.id}`}
                        >
                          {copiedId === bot.id ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant={bot.isActive ? "destructive" : "default"}
                      onClick={() => toggleBot.mutate({ id: bot.id, isActive: bot.isActive })}
                      disabled={toggleBot.isPending}
                      data-testid={`button-toggle-bot-${bot.id}`}
                    >
                      {bot.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="icon" variant="outline" data-testid={`button-delete-bot-${bot.id}`}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Bot</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{bot.name}" and all its documents and message logs. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteBot.mutate(bot.id)}
                            className="bg-destructive text-destructive-foreground"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
