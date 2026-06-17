import { useLocations } from "@/api/queries/locations";
import { useBusiness } from "@/context/business-context";
import { MapPin, ChevronRight, ChevronDown } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useOfferCategories, useCreateOfferCategory, useOffersByCategory, useOffersByCategoryWithInactive, useOffersByLocation, useOffersByLocationWithInactive, useCreateOffer, useDeleteOffer, useUpdateOffer } from "@/api/queries/locations";
import { useState } from "react";
import type { OfferSummary } from "@/api/services/locations";
import Can from "@/components/auth/Can";

export default function Offers() {
  const { data: locationsData, isLoading } = useLocations();
  const { selectedBusinessId } = useBusiness();
  const navigate = useNavigate();
  const { locationId, categoryId } = useParams<{ locationId: string; categoryId: string }>();

  // If both present, show offers info view
  if (locationId && categoryId) {
    return <OffersInfoView locationId={Number(locationId)} categoryId={Number(categoryId)} />;
  }

  // If only location present, show categories view
  if (locationId) {
    return <OffersCategoryView locationId={Number(locationId)} />;
  }

  const locations = (locationsData ?? []).filter(l => !selectedBusinessId || l.businessId === selectedBusinessId);

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Oferte</h1>
          <p className="text-muted-foreground">Alege locația pentru care vrei să gestionezi ofertele</p>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Se încarcă locațiile...</p>
        ) : locations.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <h3 className="text-xl font-semibold">Nu există locații</h3>
            <p className="text-muted-foreground">Selectează un business sau adaugă o locație.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {locations.map(loc => (
              <button key={loc.id} className="p-4 rounded-lg border border-border text-left hover:bg-accent/50" onClick={() => navigate(`/offers/${loc.id}`)}>
                <div className="text-lg font-medium">{loc.name}</div>
                <div className="flex items-center gap-2 text-sm text-foreground/70 mt-1">
                  <MapPin className="h-4 w-4" />
                  <span>{loc.address || 'Adresă indisponibilă'}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function OffersCategoryView({ locationId }: { locationId: number }) {
  const { data: categories, isLoading } = useOfferCategories();
  const { data: offersActive } = useOffersByLocation(locationId);
  const { data: offersAll } = useOffersByLocationWithInactive(locationId);
  const createCategory = useCreateOfferCategory();
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const activeByCat = (offersActive ?? []).reduce<Record<number, number>>((acc: Record<number, number>, o: OfferSummary) => {
    const id = o.category?.id as number | undefined; if (!id) return acc; acc[id] = (acc[id] || 0) + (o.isActive ? 1 : 0); return acc;
  }, {});
  const inactiveByCat = (offersAll ?? []).reduce<Record<number, number>>((acc: Record<number, number>, o: OfferSummary) => {
    const id = o.category?.id as number | undefined; if (!id) return acc; if (!o.isActive) acc[id] = (acc[id] || 0) + 1; return acc;
  }, {});

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Categorii oferte</h1>
          <p className="text-muted-foreground">Locație ID #{locationId}</p>
        </div>

        <div className="p-4 rounded-lg border border-border">
          <div className="text-sm text-foreground/70 mb-2">Adaugă categorie nouă</div>
          <div className="flex items-center gap-2">
            <input className="w-64 text-sm bg-background border border-border rounded-md p-2" placeholder="Nume categorie" value={name} onChange={(e)=> setName(e.target.value)} />
            <button
              className="text-sm px-3 py-2 rounded-md border border-border hover:bg-accent"
              onClick={async ()=>{
                if (!name.trim()) return;
                try {
                  await createCategory.mutateAsync({ name: name.trim() });
                  setName("");
                } catch (err: any) {
                  const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut crea categoria.';
                  window.alert(msg);
                }
              }}
              disabled={createCategory.isPending || !name.trim()}
            >
              {createCategory.isPending ? 'Se adaugă...' : 'Adaugă'}
            </button>
          </div>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Se încarcă categoriile...</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {(categories ?? []).map(cat => {
              const counts = { active: activeByCat[cat.id] || 0, inactive: inactiveByCat[cat.id] || 0 };
              return (
                <button key={cat.id} className="p-4 rounded-lg border border-border text-left hover:bg-accent/50" onClick={() => navigate(`/offers/${locationId}/category/${cat.id}`)}>
                  <div className="text-lg font-medium">{cat.name}</div>
                  <div className="text-sm text-foreground/70 mt-1">
                    Active: {counts.active} · Inactive: {counts.inactive}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function OffersInfoView({ locationId, categoryId }: { locationId: number; categoryId: number }) {
  const { data: offersActive, isLoading } = useOffersByCategory(categoryId);
  const { data: offersAll } = useOffersByCategoryWithInactive(categoryId);
  const [showInactive, setShowInactive] = useState(false);
  const createOffer = useCreateOffer();
  const [form, setForm] = useState<{ name: string; description: string; cover: File | null; startDate: string; endDate: string; discount: string }>({ name: '', description: '', cover: null, startDate: '', endDate: '', discount: '' });
  const [showAddOffer, setShowAddOffer] = useState(false);
  const deleteOfferMutation = useDeleteOffer(locationId, categoryId);
  const updateOfferMutation = useUpdateOffer(locationId, categoryId);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; description: string; startDate: string; endDate: string; discount: string }>({ name: '', description: '', startDate: '', endDate: '', discount: '' });

  const active = (offersActive ?? []).filter(o => o.location?.id === locationId && o.isActive);
  const inactive = (offersAll ?? []).filter(o => o.location?.id === locationId && !o.isActive);

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Oferte categorie #{categoryId}</h1>
          <p className="text-muted-foreground">Locație ID #{locationId}</p>
        </div>

        <div className="flex justify-end">
          <Can any={["create:offer","create:any"]}>
            <button className="text-sm px-3 py-2 rounded-md border border-border hover:bg-accent" onClick={()=> setShowAddOffer(v=>!v)}>
              {showAddOffer ? 'Închide formularul' : 'Adaugă ofertă'}
            </button>
          </Can>
        </div>

        {showAddOffer && (
        <div className="p-4 rounded-lg border border-border">
          <div className="text-sm font-medium mb-2">Adaugă ofertă</div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Nume</label>
              <input className="w-full text-sm bg-background border border-border rounded-md p-2" value={form.name} onChange={(e)=> setForm(f=>({...f, name: e.target.value}))} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Reducere (%)</label>
              <input className="w-full text-sm bg-background border border-border rounded-md p-2" value={form.discount} onChange={(e)=> setForm(f=>({...f, discount: e.target.value.replace(/\D/g,'')}))} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">Start (yyyy-mm-dd)</label>
              <input type="date" className="w-full text-sm bg-background border border-border rounded-md p-2" value={form.startDate} onChange={(e)=> setForm(f=>({...f, startDate: e.target.value}))} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground/70">End (yyyy-mm-dd)</label>
              <input type="date" className="w-full text-sm bg-background border border-border rounded-md p-2" value={form.endDate} onChange={(e)=> setForm(f=>({...f, endDate: e.target.value}))} />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs text-foreground/70">Descriere</label>
              <textarea className="w-full text-sm bg-background border border-border rounded-md p-2" value={form.description} onChange={(e)=> setForm(f=>({...f, description: e.target.value}))} />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs text-foreground/70">Imagine (cover)</label>
              <input type="file" className="w-full text-sm" onChange={(e)=> setForm(f=>({...f, cover: e.target.files?.[0] ?? null}))} />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-3">
            <button className="text-sm px-3 py-2 rounded-md border border-border" onClick={()=> setForm({ name: '', description: '', cover: null, startDate: '', endDate: '', discount: '' })}>Resetează</button>
            <Can any={["create:offer","create:any"]}>
            <button
              className="text-sm px-3 py-2 rounded-md border border-border hover:bg-accent"
              onClick={async ()=>{
                if (!form.name.trim() || !form.startDate || !form.endDate || !form.discount || !form.cover) {
                  window.alert('Completează numele, datele, reducerea și încarcă o imagine.');
                  return;
                }
                try {
                  await createOffer.mutateAsync({
                    name: form.name.trim(),
                    description: form.description,
                    cover: form.cover,
                    startDate: form.startDate,
                    endDate: form.endDate,
                    discount: Number(form.discount),
                    locationId,
                    categoryId,
                  });
                  setForm({ name: '', description: '', cover: null, startDate: '', endDate: '', discount: '' });
                  setShowAddOffer(false);
                } catch (err: any) {
                  const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut crea oferta.';
                  window.alert(msg);
                }
              }}
              disabled={createOffer.isPending}
            >
              {createOffer.isPending ? 'Se adaugă...' : 'Adaugă ofertă'}
            </button>
            </Can>
          </div>
        </div>
        )}

        {isLoading ? (
          <p className="text-muted-foreground">Se încarcă ofertele...</p>
        ) : active.length === 0 && inactive.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <h3 className="text-xl font-semibold">Nu există oferte</h3>
            <p className="text-muted-foreground">Nu sunt oferte în această categorie pentru locația selectată.</p>
          </div>
        ) : (
          <>
            <div>
              <h3 className="text-lg font-semibold mb-2">Active</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {active.map(o => (
                  <div key={o.id} className="p-4 rounded-lg border border-border">
                    <div className="text-lg font-medium">{o.name}</div>
                    <div className="text-sm text-foreground/70 mt-1">Activă</div>
                    {o.image ? (
                      <img src={(import.meta.env.VITE_API_BASE_URL || '') + o.image} className="mt-2 rounded-md border border-border object-cover w-full h-40" />
                    ) : (
                      <div className="mt-2 rounded-md border border-dashed border-border w-full h-40" />
                    )}
                    <div className="text-sm text-foreground/70 mt-2">
                      Perioadă: {new Date(o.startDate).toLocaleDateString('ro-RO')} – {new Date(o.endDate).toLocaleDateString('ro-RO')}
                    </div>
                    <div className="text-sm text-foreground/70">Reducere: {o.discount}%</div>
                    <p className="text-sm mt-2 line-clamp-3">{o.description}</p>
                    {editingId === o.id ? (
                      <div className="mt-3 space-y-2">
                        <div className="grid gap-2 md:grid-cols-2">
                          <input className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.name} onChange={(e)=> setEditForm(f=>({...f, name: e.target.value}))} />
                          <input className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.discount} onChange={(e)=> setEditForm(f=>({...f, discount: e.target.value.replace(/\D/g,'')}))} />
                          <input type="date" className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.startDate} onChange={(e)=> setEditForm(f=>({...f, startDate: e.target.value}))} />
                          <input type="date" className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.endDate} onChange={(e)=> setEditForm(f=>({...f, endDate: e.target.value}))} />
                        </div>
                        <textarea className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.description} onChange={(e)=> setEditForm(f=>({...f, description: e.target.value}))} />
                        <div className="flex justify-end gap-2">
                          <button className="text-xs px-2 py-1 rounded-md border border-border" onClick={()=> { setEditingId(null); }}>Anulează</button>
                          <Can any={["update:offer","update:any"]}>
                          <button className="text-xs px-2 py-1 rounded-md border border-border hover:bg-accent" onClick={async ()=>{
                            try {
                              await updateOfferMutation.mutateAsync({ id: o.id, data: {
                                name: editForm.name,
                                description: editForm.description,
                                startDate: editForm.startDate,
                                endDate: editForm.endDate,
                                discount: editForm.discount ? Number(editForm.discount) : undefined,
                                locationId,
                                categoryId,
                              }});
                              setEditingId(null);
                            } catch (err: any) {
                              const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut actualiza oferta.';
                              window.alert(msg);
                            }
                          }} disabled={updateOfferMutation.isPending}>{updateOfferMutation.isPending ? 'Se salvează...' : 'Salvează'}</button>
                          </Can>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex justify-between">
                        <Can any={["update:offer","update:any"]}>
                        <button className="text-xs px-2 py-1 rounded-md border border-border hover:bg-accent" onClick={()=> { setEditingId(o.id); setEditForm({ name: o.name, description: o.description, startDate: o.startDate?.slice(0,10) || '', endDate: o.endDate?.slice(0,10) || '', discount: String(o.discount ?? '') }); }}>Editează</button>
                        </Can>
                        <Can any={["delete:offer","delete:any"]}>
                        <button
                          className="text-xs px-2 py-1 rounded-md border border-border hover:bg-accent"
                          onClick={() => {
                            if (window.confirm(`Ștergi oferta "${o.name}"?`)) {
                              deleteOfferMutation.mutate(o.id);
                            }
                          }}
                          disabled={deleteOfferMutation.isPending}
                        >
                          {deleteOfferMutation.isPending ? 'Se șterge...' : 'Șterge'}
                        </button>
                        </Can>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mt-8 inline-flex items-center gap-2 cursor-pointer select-none" onClick={()=> setShowInactive(v=>!v)}>
                <h3 className="text-lg font-semibold">Inactive</h3>
                {showInactive ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </div>
              {showInactive && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-2">
                  {inactive.map(o => (
                    <div key={o.id} className="p-4 rounded-lg border border-border">
                      <div className="text-lg font-medium">{o.name}</div>
                      <div className="text-sm text-foreground/70 mt-1">Inactivă</div>
                      {o.image ? (
                        <img src={(import.meta.env.VITE_API_BASE_URL || '') + o.image} className="mt-2 rounded-md border border-border object-cover w-full h-40" />
                      ) : (
                        <div className="mt-2 rounded-md border border-dashed border-border w-full h-40" />
                      )}
                      <div className="text-sm text-foreground/70 mt-2">
                        Perioadă: {new Date(o.startDate).toLocaleDateString('ro-RO')} – {new Date(o.endDate).toLocaleDateString('ro-RO')}
                      </div>
                      <div className="text-sm text-foreground/70">Reducere: {o.discount}%</div>
                      <p className="text-sm mt-2 line-clamp-3">{o.description}</p>
                      {editingId === o.id ? (
                        <div className="mt-3 space-y-2">
                          <div className="grid gap-2 md:grid-cols-2">
                            <input className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.name} onChange={(e)=> setEditForm(f=>({...f, name: e.target.value}))} />
                            <input className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.discount} onChange={(e)=> setEditForm(f=>({...f, discount: e.target.value.replace(/\D/g,'')}))} />
                            <input type="date" className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.startDate} onChange={(e)=> setEditForm(f=>({...f, startDate: e.target.value}))} />
                            <input type="date" className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.endDate} onChange={(e)=> setEditForm(f=>({...f, endDate: e.target.value}))} />
                          </div>
                          <textarea className="w-full text-sm bg-background border border-border rounded-md p-2" value={editForm.description} onChange={(e)=> setEditForm(f=>({...f, description: e.target.value}))} />
                          <div className="flex justify-end gap-2">
                            <button className="text-xs px-2 py-1 rounded-md border border-border" onClick={()=> { setEditingId(null); }}>Anulează</button>
                            <Can any={["update:offer","update:any"]}>
                            <button className="text-xs px-2 py-1 rounded-md border border-border hover:bg-accent" onClick={async ()=>{
                              try {
                                await updateOfferMutation.mutateAsync({ id: o.id, data: {
                                  name: editForm.name,
                                  description: editForm.description,
                                  startDate: editForm.startDate,
                                  endDate: editForm.endDate,
                                  discount: editForm.discount ? Number(editForm.discount) : undefined,
                                  locationId,
                                  categoryId,
                                }});
                                setEditingId(null);
                              } catch (err: any) {
                                const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut actualiza oferta.';
                                window.alert(msg);
                              }
                            }} disabled={updateOfferMutation.isPending}>{updateOfferMutation.isPending ? 'Se salvează...' : 'Salvează'}</button>
                            </Can>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 flex justify-between">
                          <Can any={["update:offer","update:any"]}>
                          <button className="text-xs px-2 py-1 rounded-md border border-border hover:bg-accent" onClick={()=> { setEditingId(o.id); setEditForm({ name: o.name, description: o.description, startDate: o.startDate?.slice(0,10) || '', endDate: o.endDate?.slice(0,10) || '', discount: String(o.discount ?? '') }); }}>Editează</button>
                          </Can>
                          <Can any={["delete:offer","delete:any"]}>
                          <button
                            className="text-xs px-2 py-1 rounded-md border border-border hover:bg-accent"
                            onClick={() => {
                              if (window.confirm(`Ștergi oferta "${o.name}"?`)) {
                                deleteOfferMutation.mutate(o.id);
                              }
                            }}
                            disabled={deleteOfferMutation.isPending}
                          >
                            {deleteOfferMutation.isPending ? 'Se șterge...' : 'Șterge'}
                          </button>
                          </Can>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
