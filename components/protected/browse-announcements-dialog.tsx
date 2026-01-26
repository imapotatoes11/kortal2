"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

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

interface BrowseAnnouncementsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAnnouncementClick: (announcement: Announcement) => void;
}

interface PaginationInfo {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

const SCHOOL_ADMIN_LABEL = "School Admin";

function formatDate(value?: string | null) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getBackendUrl() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (backendUrl) {
    return backendUrl.replace(/\/$/, "");
  }
  return "http://localhost:5000";
}

export default function BrowseAnnouncementsDialog({
  open,
  onOpenChange,
  onAnnouncementClick,
}: BrowseAnnouncementsDialogProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    current_page: 1,
    per_page: 20,
    total_count: 0,
    total_pages: 1,
    has_next: false,
    has_prev: false,
  });
  const [loading, setLoading] = useState(false);

  const fetchPage = async (page: number) => {
    setLoading(true);
    try {
      const response = await fetch(
        `${getBackendUrl()}/api/announcements/browse?page=${page}`,
        {
          cache: "no-store",
          headers: {
            accept: "application/json",
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to fetch");
      }
      const data = await response.json();
      setAnnouncements(data.announcements || []);
      setPagination(data.pagination || pagination);
    } catch (error) {
      console.error("Failed to load announcements:", error);
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchPage(1);
    }
  }, [open]);

  const handlePrevPage = () => {
    if (pagination.has_prev) {
      fetchPage(pagination.current_page - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination.has_next) {
      fetchPage(pagination.current_page + 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Browse All Announcements
          </DialogTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {pagination.total_count} total announcements
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Loading...
              </p>
            </div>
          ) : announcements.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No announcements found.
              </p>
            </div>
          ) : (
            announcements.map((announcement) => {
              const isSchoolAdmin = announcement.course === SCHOOL_ADMIN_LABEL;
              return (
                <button
                  key={announcement.id}
                  onClick={() => {
                    onOpenChange(false);
                    onAnnouncementClick(announcement);
                  }}
                  className="w-full text-left group flex flex-col gap-1 rounded-lg border border-gray-200 dark:border-gray-800 p-3 transition-colors hover:border-gray-300 hover:bg-gray-50 dark:hover:border-gray-700 dark:hover:bg-gray-900"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {announcement.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>{formatDate(announcement.published_at)}</span>
                    <span>•</span>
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
                    {!announcement.is_relevant && (
                      <Badge
                        variant="outline"
                        className="text-xs border-gray-400 text-gray-600 dark:text-gray-400"
                      >
                        Non-urgent
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                    {announcement.ai_summary || announcement.content || "No summary available."}
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-800">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevPage}
            disabled={!pagination.has_prev || loading}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {pagination.current_page} of {pagination.total_pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={!pagination.has_next || loading}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
