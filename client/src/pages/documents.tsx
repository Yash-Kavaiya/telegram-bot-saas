import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { FileText, Upload, Trash2, File, FileType, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { Bot as BotType, Document as DocType } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useDropzone } from "react-dropzone";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getStatusBadge(status: string) {
  switch (status) {
    case "ready":
      return <Badge variant="default"><CheckCircle2 className="h-3 w-3 mr-1" />Ready</Badge>;
    case "processing":
      return <Badge variant="secondary"><Loader2 className="h-3 w-3 mr-1 animate-spin" />Processing</Badge>;
    case "error":
      return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Error</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function getFileIcon(fileType: string) {
  if (fileType.includes("pdf")) return <FileType className="h-5 w-5 text-red-500" />;
  if (fileType.includes("doc")) return <FileText className="h-5 w-5 text-blue-500" />;
  if (fileType.includes("markdown") || fileType.includes("md")) return <FileText className="h-5 w-5 text-purple-500" />;
  return <File className="h-5 w-5 text-muted-foreground" />;
}

export default function DocumentsPage() {
  const { toast } = useToast();
  const [selectedBotId, setSelectedBotId] = useState<string>("");

  const { data: bots } = useQuery<BotType[]>({ queryKey: ["/api/bots"] });
  const { data: documents, isLoading } = useQuery<DocType[]>({ queryKey: ["/api/documents"] });

  const uploadDoc = useMutation({
    mutationFn: async (file: File) => {
      if (!selectedBotId) throw new Error("Please select a bot first");
      const formData = new FormData();
      formData.append("file", file);
      formData.append("botId", selectedBotId);
      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Upload failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Document uploaded", description: "Your document is being processed." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    },
  });

  const deleteDoc = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Document deleted" });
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

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => uploadDoc.mutate(file));
  }, [selectedBotId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/plain": [".txt"],
      "text/markdown": [".md"],
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxSize: 10 * 1024 * 1024,
    disabled: !selectedBotId,
  });

  const filteredDocs = selectedBotId
    ? documents?.filter((d) => d.botId === parseInt(selectedBotId))
    : documents;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-documents-title">Documents</h1>
        <p className="text-muted-foreground text-sm mt-1">Upload knowledge base files for your bots</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2 max-w-xs">
          <Label>Select Bot</Label>
          <Select value={selectedBotId} onValueChange={setSelectedBotId}>
            <SelectTrigger data-testid="select-bot">
              <SelectValue placeholder="Choose a bot..." />
            </SelectTrigger>
            <SelectContent>
              {bots?.map((bot) => (
                <SelectItem key={bot.id} value={String(bot.id)}>{bot.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-md p-8 text-center transition-colors cursor-pointer ${
            isDragActive
              ? "border-primary bg-primary/5"
              : selectedBotId
              ? "border-border hover:border-primary/50"
              : "border-border opacity-50 cursor-not-allowed"
          }`}
          data-testid="dropzone-upload"
        >
          <input {...getInputProps()} data-testid="input-file-upload" />
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="h-6 w-6 text-primary" />
            </div>
            {uploadDoc.isPending ? (
              <div className="space-y-1">
                <p className="text-sm font-medium">Uploading...</p>
                <Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" />
              </div>
            ) : isDragActive ? (
              <p className="text-sm font-medium text-primary">Drop files here</p>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  {selectedBotId ? "Drag & drop files or click to browse" : "Select a bot first"}
                </p>
                <p className="text-xs text-muted-foreground">PDF, TXT, DOCX, Markdown (max 10MB)</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4 flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !filteredDocs || filteredDocs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 space-y-3">
            <FileText className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No documents uploaded yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredDocs.map((doc) => {
            const botName = bots?.find((b) => b.id === doc.botId)?.name || "Unknown Bot";
            return (
              <Card key={doc.id} data-testid={`card-document-${doc.id}`}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                      {getFileIcon(doc.fileType)}
                    </div>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <p className="text-sm font-medium truncate">{doc.originalName}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{botName}</span>
                        <span>&middot;</span>
                        <span>{formatFileSize(doc.fileSize)}</span>
                        <span>&middot;</span>
                        <span>{doc.createdAt ? formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true }) : ""}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(doc.status)}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="outline" data-testid={`button-delete-doc-${doc.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Document</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete "{doc.originalName}". This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteDoc.mutate(doc.id)}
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
            );
          })}
        </div>
      )}
    </div>
  );
}
