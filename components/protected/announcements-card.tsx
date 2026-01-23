import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import AnnouncementsRefreshButton from "@/components/protected/announcements-refresh-button";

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

const SCHOOL_ADMIN_LABEL = "School Admin";

function formatDate(value?: string | null) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getBackendUrl() {
  // Use the backend URL from environment variables
  const backendUrl = process.env.BACKEND_URL;
  if (backendUrl) {
    // Remove trailing slash if present
    return backendUrl.replace(/\/$/, "");
  }
  // Fallback to localhost for local development
  return "http://localhost:5000";
}

async function fetchAnnouncements(): Promise<Announcement[]> {
  const endpoint = `${getBackendUrl()}/api/announcements/get`;
  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      headers: {
        accept: "application/json",
      },
    });
    if (!response.ok) return [];
    const payload = await response.json();
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.announcements)) return payload.announcements;
    return [];
  } catch (error) {
    console.error("Failed to load announcements:", error);
    return [];
  }
}

export default async function AnnouncementsCard() {
  const announcements = await fetchAnnouncements();

  return (
    <Card className="w-full shadow-lg bg-white dark:bg-black">
      <CardHeader className="pb-4 flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Urgent Announcements
        </CardTitle>
        <AnnouncementsRefreshButton />
      </CardHeader>
      <CardContent className="pt-0">
        {announcements.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No urgent updates.
          </p>
        ) : (
          <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-2">
            {announcements.map((announcement) => {
              const isSchoolAdmin = announcement.course === SCHOOL_ADMIN_LABEL;
              return (
                <a
                  key={announcement.id}
                  href={announcement.link}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col gap-1 rounded-lg border border-transparent p-3 transition-colors hover:border-gray-200 hover:bg-gray-50 dark:hover:border-gray-800 dark:hover:bg-gray-900"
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
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {announcement.ai_summary || "No summary available."}
                  </p>
                </a>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
