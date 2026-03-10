import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateLeadStatus } from "@/hooks/useLeads";
import type { Tables } from "@/integrations/supabase/types";

type Lead = Tables<"leads">;

const statusVariant: Record<Lead["status"], "new" | "contacted" | "converted"> = {
  New: "new",
  Contacted: "contacted",
  Converted: "converted",
};

const sourceLabels: Record<Lead["source"], string> = {
  website: "Website",
  referral: "Referral",
  social_media: "Social Media",
};

export function LeadTable({ leads }: { leads: Lead[] }) {
  const navigate = useNavigate();
  const updateStatus = useUpdateLeadStatus();

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                No leads found
              </TableCell>
            </TableRow>
          ) : (
            leads.map((lead) => (
              <TableRow
                key={lead.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => navigate(`/admin/leads/${lead.id}`)}
              >
                <TableCell className="font-medium">{lead.name}</TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell>{lead.phone}</TableCell>
                <TableCell>{sourceLabels[lead.source]}</TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Select
                    value={lead.status}
                    onValueChange={(val) =>
                      updateStatus.mutate({ id: lead.id, status: val as Lead["status"] })
                    }
                  >
                    <SelectTrigger className="w-[130px] h-8 border-0 p-0">
                      <Badge variant={statusVariant[lead.status]}>{lead.status}</Badge>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Contacted">Contacted</SelectItem>
                      <SelectItem value="Converted">Converted</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {format(new Date(lead.created_at), "MMM d, yyyy")}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
