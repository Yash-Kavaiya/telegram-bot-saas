import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MessageSquare, Clock, Search, Bot, User } from "lucide-react";
import type { Bot as BotType, MessageLog } from "@shared/schema";
import { formatDistanceToNow, format } from "date-fns";

export default function ActivityPage() {
  const [selectedBotId, setSelectedBotId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: bots } = useQuery<BotType[]>({ queryKey: ["/api/bots"] });
  const { data: messages, isLoading } = useQuery<MessageLog[]>({
    queryKey: ["/api/messages", selectedBotId],
  });

  const filtered = messages?.filter((msg) => {
    if (selectedBotId !== "all" && msg.botId !== parseInt(selectedBotId)) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        msg.userMessage.toLowerCase().includes(q) ||
        msg.botResponse.toLowerCase().includes(q) ||
        (msg.telegramUsername || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalMessages = filtered?.length || 0;
  const avgResponseTime = filtered?.length
    ? Math.round(filtered.reduce((acc, m) => acc + (m.responseTime || 0), 0) / filtered.length)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-activity-title">Activity</h1>
        <p className="text-muted-foreground text-sm mt-1">Monitor your bot conversations and performance</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Messages</p>
              <p className="text-xl font-bold" data-testid="text-total-messages">{totalMessages}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Response</p>
              <p className="text-xl font-bold" data-testid="text-avg-response">{avgResponseTime}ms</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Bot className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Bots</p>
              <p className="text-xl font-bold" data-testid="text-active-bots">{bots?.filter((b) => b.isActive).length || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-2">
          <Label>Filter by Bot</Label>
          <Select value={selectedBotId} onValueChange={setSelectedBotId}>
            <SelectTrigger className="w-48" data-testid="select-activity-bot">
              <SelectValue placeholder="All bots" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Bots</SelectItem>
              {bots?.map((bot) => (
                <SelectItem key={bot.id} value={String(bot.id)}>{bot.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[200px] max-w-sm space-y-2">
          <Label>Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-messages"
            />
          </div>
        </div>
      </div>

      <Card>
        {isLoading ? (
          <CardContent className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </CardContent>
        ) : !filtered || filtered.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-16 space-y-3">
            <MessageSquare className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No messages found</p>
            <p className="text-xs text-muted-foreground">Messages will appear here once your bots receive them</p>
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Response</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((msg) => {
                  const botName = bots?.find((b) => b.id === msg.botId)?.name;
                  return (
                    <TableRow key={msg.id} data-testid={`row-message-${msg.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm truncate max-w-[120px]">
                              {msg.telegramUsername ? `@${msg.telegramUsername}` : `User ${msg.telegramUserId}`}
                            </p>
                            {botName && <p className="text-xs text-muted-foreground truncate">{botName}</p>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <p className="text-sm truncate">{msg.userMessage}</p>
                      </TableCell>
                      <TableCell className="max-w-[250px]">
                        <p className="text-sm text-muted-foreground truncate">{msg.botResponse}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        {msg.responseTime ? (
                          <Badge variant="secondary" className="text-xs font-mono">
                            {msg.responseTime}ms
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap text-sm text-muted-foreground">
                        {msg.createdAt ? formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true }) : "-"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
