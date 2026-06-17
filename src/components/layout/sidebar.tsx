import { Calendar, Home, UtensilsCrossed } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";
import { useLogoutUser } from "@/api/queries/auth";
import { useBusiness } from "@/context/business-context";
import { useCreateBusiness, useDeleteBusiness } from "@/api/queries/locations";
import { useUpdateBusiness } from "@/api/queries/locations";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import React from "react";
import { Tag } from "lucide-react";

const topLinks = [
  {
    id: 1,
    label: "Acasa",
    path: "/home",
    icon: <Home />,
  },
  {
    id: 2,
    label: "Evenimente",
    path: "/events",
    icon: <Calendar />,
  },
  {
    id: 3,
    label: "Locatii",
    path: "/locations",
    icon: <UtensilsCrossed />,
  },
  {
    id: 4,
    label: "Oferte",
    path: "/offers",
    icon: <Tag />,
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { mutateAsync: logoutUser, isPending } = useLogoutUser();
  const { businesses, selectedBusinessId, setSelectedBusinessId, loading } = useBusiness();
  const createBusiness = useCreateBusiness();
  const deleteBusiness = useDeleteBusiness();
  const updateBusiness = useUpdateBusiness();
  const [showAddBusiness, setShowAddBusiness] = React.useState(false);
  const [showManageBusinesses, setShowManageBusinesses] = React.useState(false);
  const [businessName, setBusinessName] = React.useState("");
  const [businessDescription, setBusinessDescription] = React.useState("");
  const [deletingId, setDeletingId] = React.useState<number | null>(null);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [editingName, setEditingName] = React.useState<string>("");
  const [editingDesc, setEditingDesc] = React.useState<string>("");
  return (
    <aside className="fixed top-[60px] z-30 hidden h-[calc(100vh-60px)] w-full shrink-0 md:sticky md:block p-4 bg-background border-r border-border">
      <div className="h-full flex flex-col">
        <div className="flex flex-col gap-2 mb-4 flex-1">
          {topLinks.map((link) => (
            <NavLink
              key={link.id}
              to={link.path}
              className={({ isActive }) =>
                cn([
                  "flex items-center justify-between text-foreground/80 text-sm font-normal p-2 rounded-md transition-all duration-150 ease-in border border-transparent",
                  "focus-visible:outline focus-visible:-outline-offset-1 focus-visible:outline-ring",
                  isActive
                    ? "bg-accent text-accent-foreground font-bold"
                    : "hover:bg-accent/50 hover:text-accent-foreground",
                ])
              }
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <p>{link.label}</p>
              </div>
            </NavLink>
          ))}
        </div>
        {/* Business selector */}
        <div className="mb-2">
          {loading ? (
            <div className="w-full flex items-center justify-between p-2 rounded-md border border-border text-sm text-foreground/70">
              <span>Se încarcă business-urile...</span>
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : (
            <div className="w-full p-2 rounded-md border border-border">
              <div className="text-xs text-foreground/70 mb-2">Business curent</div>
              <select
                className="w-full text-sm bg-background border border-border rounded-md p-2"
                value={selectedBusinessId ?? ''}
                onChange={(e) => setSelectedBusinessId(Number(e.target.value))}
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        {/* Add Business Button */}
        <div className="mb-2">
          <Button variant="outline" className="w-full" onClick={() => setShowAddBusiness(true)}>
            Adaugă business
          </Button>
        </div>
        {/* Manage Businesses Button */}
        <div className="mb-2">
          <Button variant="outline" className="w-full" onClick={() => setShowManageBusinesses(true)}>
            Gestionează business-uri
          </Button>
        </div>
        {showAddBusiness && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Adaugă Business</h3>
                <Button variant="outline" size="sm" onClick={() => setShowAddBusiness(false)}>✕</Button>
              </div>
              <div className="space-y-3">
                <Input placeholder="Numele business-ului" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                <Textarea placeholder="Descriere" value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowAddBusiness(false)}>Anulează</Button>
                <Button
                  onClick={async () => {
                    const created = await createBusiness.mutateAsync({ name: businessName, description: businessDescription });
                    setShowAddBusiness(false);
                    setBusinessName("");
                    setBusinessDescription("");
                    // Select newly created
                    setSelectedBusinessId(created.id);
                  }}
                  disabled={createBusiness.isPending || !businessName.trim()}
                >
                  {createBusiness.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Creează'}
                </Button>
              </div>
            </div>
          </div>
        )}
        {showManageBusinesses && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Business-urile mele</h3>
                <Button variant="outline" size="sm" onClick={() => setShowManageBusinesses(false)}>✕</Button>
              </div>
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {businesses.length === 0 ? (
                  <div className="text-sm text-foreground/70">Nu ai business-uri.</div>
                ) : (
                  businesses.map((b) => (
                    <div key={b.id} className="p-2 rounded border border-border space-y-2">
                      {editingId === b.id ? (
                        <div className="space-y-2">
                          <Input value={editingName} onChange={(e)=> setEditingName(e.target.value)} />
                          <Textarea value={editingDesc} onChange={(e)=> setEditingDesc(e.target.value)} />
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={()=> { setEditingId(null); setEditingName(""); setEditingDesc(""); }}>Anulează</Button>
                            <Button size="sm" onClick={async ()=> { await updateBusiness.mutateAsync({ id: b.id, data: { name: editingName, description: editingDesc } }); setEditingId(null); }}>Salvează</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium">{b.name}</div>
                            {/* Description not available in BusinessSummary */}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={()=> { setEditingId(b.id); setEditingName(b.name); setEditingDesc(''); }}>Editează</Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={async () => {
                                const confirmed = window.confirm(`Ștergi business-ul "${b.name}"?`);
                                if (!confirmed) return;
                                setDeletingId(b.id);
                                try {
                                  await deleteBusiness.mutateAsync(b.id);
                                  if (selectedBusinessId === b.id) {
                                    setSelectedBusinessId(null);
                                  }
                                } finally {
                                  setDeletingId(null);
                                }
                              }}
                              disabled={isPending}
                            >
                              {isPending && deletingId === b.id ? 'Se șterge...' : 'Șterge'}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
        <div className="mt-2">
          <Button
            variant="destructive"
            className="w-full flex items-center justify-between"
            onClick={async () => {
              await logoutUser();
              navigate('/login');
            }}
            disabled={isPending}
          >
            <span className="text-sm">Logout</span>
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </aside>
  );
}
