import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  variant: "total" | "new" | "contacted" | "converted";
}

const variantStyles = {
  total: "bg-card text-card-foreground",
  new: "bg-status-new-bg text-status-new",
  contacted: "bg-status-contacted-bg text-status-contacted",
  converted: "bg-status-converted-bg text-status-converted",
};

export function StatCard({ title, value, icon: Icon, variant }: StatCardProps) {
  return (
    <Card className="shadow-sm">
      <CardContent className="flex items-center gap-4 p-6">
        <div className={`rounded-lg p-3 ${variantStyles[variant]}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold font-heading">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
