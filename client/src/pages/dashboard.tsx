import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, FileText, MessageSquare, Activity, ArrowUpRight, Clock } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import type { Bot as BotType, Document as DocType, MessageLog } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface DashboardStats {
  totalBots: number;
  activeBots: number;
  totalDocuments: number;
  totalMessages: number;
  recentMessages: MessageLog[];
  recentBots: BotType[];
}

function StatCard({ title, value, subtitle, icon: Icon, color }: { title: string; value: string | number; subtitle: string; icon: any; color: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Overview of your bot activity</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
            <CardContent className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
            <CardContent className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const data = stats || { totalBots: 0, activeBots: 0, totalDocuments: 0, totalMessages: 0, recentMessages: [], recentBots: [] };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Overview of your bot activity</p>
        </div>
        <Link href="/bots">
          <Button data-testid="button-new-bot">
            <Bot className="h-4 w-4 mr-2" />
            Add Bot
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Bots"
          value={data.totalBots}
          subtitle={`${data.activeBots} active`}
          icon={Bot}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          title="Active Bots"
          value={data.activeBots}
          subtitle="Currently running"
          icon={Activity}
          color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="Documents"
          value={data.totalDocuments}
          subtitle="Uploaded files"
          icon={FileText}
          color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Messages"
          value={data.totalMessages}
          subtitle="Total processed"
          icon={MessageSquare}
          color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <CardTitle className="text-base">Your Bots</CardTitle>
            <Link href="/bots">
              <Button variant="ghost" size="sm" data-testid="link-view-bots">
                View All <ArrowUpRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentBots.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <Bot className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="text-sm text-muted-foreground">No bots yet</p>
                <Link href="/bots">
                  <Button size="sm" variant="outline">Create your first bot</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {data.recentBots.slice(0, 5).map((bot) => (
                  <div key={bot.id} className="flex items-center gap-3 p-2 rounded-md hover-elevate" data-testid={`card-bot-${bot.id}`}>
                    <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{bot.name}</p>
                      <p className="text-xs text-muted-foreground">@{bot.username || "unknown"}</p>
                    </div>
                    <Badge variant={bot.isActive ? "default" : "secondary"} className="shrink-0">
                      {bot.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <Link href="/activity">
              <Button variant="ghost" size="sm" data-testid="link-view-activity">
                View All <ArrowUpRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentMessages.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="text-sm text-muted-foreground">No messages yet</p>
                <p className="text-xs text-muted-foreground">Messages will appear here once your bots start receiving them</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.recentMessages.slice(0, 5).map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3 p-2 rounded-md" data-testid={`card-message-${msg.id}`}>
                    <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0 mt-0.5">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <p className="text-sm truncate">{msg.userMessage}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>@{msg.telegramUsername || msg.telegramUserId}</span>
                        {msg.responseTime && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {msg.responseTime}ms
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {msg.createdAt ? formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true }) : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
