import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type Lead = Tables<"leads">;
type LeadNote = Tables<"lead_notes">;

export function useLeads(search?: string, statusFilter?: string) {
  return useQuery({
    queryKey: ["leads", search, statusFilter],
    queryFn: async () => {
      let query = supabase.from("leads").select("*").order("created_at", { ascending: false });
      if (search) {
        query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
      }
      if (statusFilter && statusFilter !== "all") {
        query = query.eq("status", statusFilter as Lead["status"]);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as Lead[];
    },
  });
}

export function useLead(id: string) {
  return useQuery({
    queryKey: ["lead", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("leads").select("*").eq("id", id).single();
      if (error) throw error;
      return data as Lead;
    },
    enabled: !!id,
  });
}

export function useLeadNotes(leadId: string) {
  return useQuery({
    queryKey: ["lead_notes", leadId],
    queryFn: async () => {
      const { data, error } = await supabase.from("lead_notes").select("*").eq("lead_id", leadId).order("created_at", { ascending: false });
      if (error) throw error;
      return data as LeadNote[];
    },
    enabled: !!leadId,
  });
}

export function useUpdateLeadStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Lead["status"] }) => {
      const { error } = await supabase.from("leads").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["lead"] });
    },
  });
}

export function useAddNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (note: TablesInsert<"lead_notes">) => {
      const { error } = await supabase.from("lead_notes").insert(note);
      if (error) throw error;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["lead_notes", variables.lead_id] });
    },
  });
}

export function useSubmitLead() {
  return useMutation({
    mutationFn: async (lead: TablesInsert<"leads">) => {
      const { error } = await supabase.from("leads").insert(lead);
      if (error) throw error;
    },
  });
}

export function useLeadStats() {
  return useQuery({
    queryKey: ["lead_stats"],
    queryFn: async () => {
      const { data, error } = await supabase.from("leads").select("status");
      if (error) throw error;
      const total = data.length;
      const newLeads = data.filter(l => l.status === "New").length;
      const contacted = data.filter(l => l.status === "Contacted").length;
      const converted = data.filter(l => l.status === "Converted").length;
      return { total, newLeads, contacted, converted };
    },
  });
}
