import { LoadingSpinner } from "@/components/layout/loading-spinner";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-80 items-center justify-center">
      <LoadingSpinner className="h-8 w-8" />
    </div>
  );
}
