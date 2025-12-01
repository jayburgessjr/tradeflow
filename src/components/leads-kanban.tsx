"use client";

import { useState } from "react";
import { Lead, Customer, LeadStatus, LeadUrgency } from "@prisma/client";
import { Phone, Mail, MapPin, Clock, ExternalLink } from "lucide-react";
import Link from "next/link";

type LeadWithCustomer = Lead & {
  customer: Customer | null;
};

interface LeadsKanbanProps {
  leads: LeadWithCustomer[];
  tenantSlug: string;
}

const columns: { status: LeadStatus; label: string; color: string }[] = [
  { status: LeadStatus.NEW, label: "New", color: "bg-blue-100 text-blue-800" },
  { status: LeadStatus.IN_PROGRESS, label: "In Progress", color: "bg-yellow-100 text-yellow-800" },
  { status: LeadStatus.SCHEDULED, label: "Scheduled", color: "bg-green-100 text-green-800" },
  { status: LeadStatus.WON, label: "Won", color: "bg-emerald-100 text-emerald-800" },
  { status: LeadStatus.LOST, label: "Lost", color: "bg-gray-100 text-gray-800" },
];

export function LeadsKanban({ leads: initialLeads, tenantSlug }: LeadsKanbanProps) {
  const [leads, setLeads] = useState(initialLeads);

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    // Optimistic update
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, status: newStatus } : lead))
    );

    // Update on server
    try {
      const response = await fetch(`/api/app/leads/${leadId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        // Revert on error
        setLeads(initialLeads);
        alert("Failed to update lead status");
      }
    } catch (error) {
      setLeads(initialLeads);
      alert("Failed to update lead status");
    }
  };

  const getLeadsByStatus = (status: LeadStatus) => {
    return leads.filter((lead) => lead.status === status);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {columns.map((column) => {
        const columnLeads = getLeadsByStatus(column.status);
        return (
          <div key={column.status} className="bg-gray-100 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">{column.label}</h3>
              <span className="text-sm text-gray-600">{columnLeads.length}</span>
            </div>

            <div className="space-y-3">
              {columnLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-gray-900">{lead.name}</h4>
                      {lead.urgency === LeadUrgency.EMERGENCY && (
                        <span className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full">
                          Emergency
                        </span>
                      )}
                      {lead.urgency === LeadUrgency.URGENT && (
                        <span className="text-xs px-2 py-1 bg-orange-100 text-orange-800 rounded-full">
                          Urgent
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <a href={`tel:${lead.phone}`} className="hover:text-primary-600">
                          {lead.phone}
                        </a>
                      </div>
                      {lead.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          <a href={`mailto:${lead.email}`} className="hover:text-primary-600">
                            {lead.email}
                          </a>
                        </div>
                      )}
                      {lead.address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 mt-0.5" />
                          <span className="line-clamp-1">{lead.address}</span>
                        </div>
                      )}
                    </div>

                    {lead.issueDescription && (
                      <p className="text-sm text-gray-700 line-clamp-2">{lead.issueDescription}</p>
                    )}

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </div>

                    {/* Quick actions */}
                    <div className="pt-2 border-t border-gray-100">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                        className="w-full text-xs px-2 py-1 border border-gray-300 rounded"
                      >
                        {columns.map((col) => (
                          <option key={col.status} value={col.status}>
                            Move to {col.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <Link
                      href={`/app/leads/${lead.id}`}
                      className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 mt-2"
                    >
                      View details <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}

              {columnLeads.length === 0 && (
                <div className="text-center text-sm text-gray-500 py-8">No leads</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
