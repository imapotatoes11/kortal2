"use client";

import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";

interface Announcement {
  id: string;
  course: string;
  title: string;
  link: string;
  content?: string | null;
  published_at?: string | null;
  is_relevant?: boolean;
  ai_summary?: string | null;
}

interface AnnouncementDetailDialogProps {
  announcement: Announcement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SCHOOL_ADMIN_LABEL = "School Admin";

function formatDate(value?: string | null) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AnnouncementDetailDialog({
  announcement,
  open,
  onOpenChange,
}: AnnouncementDetailDialogProps) {
  if (!announcement) return null;

  const isSchoolAdmin = announcement.course === SCHOOL_ADMIN_LABEL;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold pr-8">
            {announcement.title}
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-2 pt-2">
            <Badge
              variant={isSchoolAdmin ? "outline" : "secondary"}
              className={cn(
                "text-xs",
                isSchoolAdmin
                  ? "border-blue-500/60 text-blue-600 dark:text-blue-300"
                  : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
              )}
            >
              {announcement.course}
            </Badge>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatDate(announcement.published_at)}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {announcement.ai_summary && (
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 p-4 border border-blue-200 dark:border-blue-800">
              <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                Summary
              </h4>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                {announcement.ai_summary}
              </p>
            </div>
          )}

          {announcement.content && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Full Content
              </h4>
              <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {announcement.content}
              </div>
            </div>
          )}

          <Button
            asChild
            className="w-full"
            variant="default"
          >
            <a
              href={announcement.link}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2"
            >
              View Original Announcement
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
