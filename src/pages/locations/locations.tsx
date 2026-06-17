import { ChevronDown, ChevronRight, MapPin, Phone, Users as UsersIcon, UtensilsCrossed, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/ui/datatable";
import { useState, useMemo, useEffect, useRef } from "react";
import { useLocations } from "@/api/queries/locations";
import { useUpdateLocation } from "@/api/queries/locations";
import { useFacilities, useAmenities, useCreateFacility, useCreateAmenity } from "@/api/queries/locations";
import type { BusinessLocation } from "@/api/services/locations";
import AddLocationForm from "@/components/forms/add-location-form";
import { useBusiness } from "@/context/business-context";
import { useDeleteLocation } from "@/api/queries/locations";
import { useUpdateLocationSchedule } from "@/api/queries/locations";
import { useToggleLocationFacilityStatus, useToggleLocationAmenityStatus } from "@/api/queries/locations";
import { updateFacility, updateAmenity } from "@/api/services/locations";
import { useQueryClient } from "@tanstack/react-query";
import Can from "@/components/auth/Can";
import { usePermissions } from "@/hooks/use-permissions";
import { useLocation as useLocationById } from "@/api/queries/locations";
import { useUploadLocationGallery } from "@/api/queries/locations";

function LocationGallery({ id, toImageUrl }: { id: number; toImageUrl: (p?: string | null) => string | null }) {
  const { data, isLoading } = useLocationById(id);
  const upload = useUploadLocationGallery();
  const media = (data as any)?.media as Array<any> | undefined;
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  if (isLoading) return <p className="text-xs text-muted-foreground">Se încarcă galeria...</p>;
  return (
    <div className="space-y-2 md:col-span-2">
      <p className="text-sm text-muted-foreground">Galerie</p>
      <div>
        <label className="text-xs text-foreground/70 block mb-1">Adaugă imagini (maxim 10 în total)</label>
        <input
          type="file"
          multiple
          accept="image/*"
          className="text-sm"
          ref={fileRef}
          id={`gallery-input-${id}`}
          name="images"
          key={`gallery-input-${id}`}
          onClick={(e)=> { e.stopPropagation(); }}
          onMouseDown={(e)=> { e.stopPropagation(); }}
          onPointerDown={(e)=> { e.stopPropagation(); }}
          onFocus={(e)=> { e.stopPropagation(); }}
          onChange={(e)=>{
            const files = Array.from(e.target.files || []) as File[];
            setSelectedFiles(files);
          }}
          onChangeCapture={(e)=>{
            const files = Array.from((e.target as HTMLInputElement).files || []) as File[];
            setSelectedFiles(files);
          }}
          onInput={(e)=>{
            const files = Array.from((e.target as HTMLInputElement).files || []) as File[];
            setSelectedFiles(files);
          }}
        />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <Button
          size="sm"
          disabled={upload.isPending || selectedFiles.length === 0}
          onClick={async ()=>{
            const current = (Array.isArray(media) ? media.length : 0);
            const remaining = Math.max(0, 10 - current);
            const toSend = selectedFiles.slice(0, remaining);
            if (toSend.length === 0) {
              window.alert('Galeria are deja 10 imagini.');
              return;
            }
            try {
              for (const f of toSend) {
                await upload.mutateAsync({ id, images: [f] });
              }
              setSelectedFiles([]);
              if (fileRef.current) fileRef.current.value = '';
            } catch (err: any) {
              const msg = err?.response?.data?.message || err?.message || 'Upload eșuat.';
              window.alert(msg);
            }
          }}
        >
          {upload.isPending ? 'Se încarcă...' : 'Încarcă'}
        </Button>
        {selectedFiles.length > 0 ? (
          <span className="text-xs text-foreground/70">{selectedFiles.length} fișier(e) selectate: {selectedFiles.map(f=>f.name).join(', ')}</span>
        ) : null}
      </div>
      {Array.isArray(media) && media.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {media.map(m => {
            const src = toImageUrl(m.url);
            if (!src) return null;
            return (
              <a key={m.id} href={src} target="_blank" rel="noreferrer" className="block">
                <img src={src} alt={m.altText || m.fileName || 'media'} className="w-full h-28 object-cover rounded border border-border" />
              </a>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-foreground/70">Nu există imagini încă.</p>
      )}
    </div>
  );
}

export default function Locations() {
  const { has } = usePermissions();
  const { data, isLoading } = useLocations();
  const { selectedBusinessId } = useBusiness();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [scheduleFor, setScheduleFor] = useState<BusinessLocation | null>(null);
  const deleteLocationMutation = useDeleteLocation();
  const updateSchedule = useUpdateLocationSchedule();
  const toggleFacility = useToggleLocationFacilityStatus();
  const toggleAmenity = useToggleLocationAmenityStatus();
  const queryClient = useQueryClient();
  const updateLocationMutation = useUpdateLocation();
  const { data: allFacilities = [] } = useFacilities();
  const { data: allAmenities = [] } = useAmenities();
  const createFacilityMutation = useCreateFacility();
  const createAmenityMutation = useCreateAmenity();

  const [manageFor, setManageFor] = useState<BusinessLocation | null>(null);
  const [editFacilityId, setEditFacilityId] = useState<number | null>(null);
  const [editFacilityName, setEditFacilityName] = useState<string>("");
  const [editAmenityId, setEditAmenityId] = useState<number | null>(null);
  const [editAmenityName, setEditAmenityName] = useState<string>("");
  const [editAmenityDesc, setEditAmenityDesc] = useState<string>("");
  const [editAmenityIcon, setEditAmenityIcon] = useState<File | null>(null);
  const [editMenuForId, setEditMenuForId] = useState<number | null>(null);
  const [editMenuUrl, setEditMenuUrl] = useState<string>("");
  const [attachFacilityIds, setAttachFacilityIds] = useState<number[]>([]);
  const [attachAmenityIds, setAttachAmenityIds] = useState<number[]>([]);
  const [newFacilityName, setNewFacilityName] = useState<string>("");
  const [newAmenityName, setNewAmenityName] = useState<string>("");
  const [newAmenityDesc, setNewAmenityDesc] = useState<string>("");
  const [newAmenityIcon, setNewAmenityIcon] = useState<File | null>(null);
  const [showFacilityPicker, setShowFacilityPicker] = useState<boolean>(false);
  const [showAmenityPicker, setShowAmenityPicker] = useState<boolean>(false);
  const [showAddFacilityMini, setShowAddFacilityMini] = useState<boolean>(false);
  const [showAddAmenityMini, setShowAddAmenityMini] = useState<boolean>(false);

  const toggle = (id: number) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const allLocations: BusinessLocation[] = data ?? [];
  const locations = useMemo(
    () => (selectedBusinessId ? allLocations.filter(l => l.businessId === selectedBusinessId) : allLocations),
    [allLocations, selectedBusinessId]
  );

  const toImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const base = import.meta.env.VITE_API_BASE_URL || '';
    return `${base}${path}`;
  };

  type Interval = { dayOfWeek: string; startTime: string; endTime: string };
  const [intervals, setIntervals] = useState<Interval[]>([
    { dayOfWeek: 'Luni - Vineri', startTime: '08:00', endTime: '22:00' },
    { dayOfWeek: 'Sambata', startTime: '08:00', endTime: '23:00' },
    { dayOfWeek: 'Duminica', startTime: '10:00', endTime: '22:00' },
  ]);

  useEffect(() => {
    if (!scheduleFor) return;
    const existing = Array.isArray(scheduleFor.schedule) ? scheduleFor.schedule : [];
    if (existing.length > 0) {
      setIntervals(existing.map(s => ({ dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime })));
    } else {
      setIntervals([
        { dayOfWeek: 'Luni - Vineri', startTime: '08:00', endTime: '22:00' },
        { dayOfWeek: 'Sambata', startTime: '08:00', endTime: '23:00' },
        { dayOfWeek: 'Duminica', startTime: '10:00', endTime: '22:00' },
      ]);
    }
  }, [scheduleFor]);

  const days = ['Luni', 'Marti', 'Miercuri', 'Joi', 'Vineri', 'Sambata', 'Duminica', 'Luni - Vineri'];

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <UtensilsCrossed className="h-8 w-8 text-primary" />
            Locații
          </h1>
          <p className="text-muted-foreground">
            Descoperă cele mai bune locații din orașul tău
          </p>
        </div>

        {/* Add Location Button */}
        <div className="flex justify-end">
          <Can any={["create:location","create:any"]}>
            <Button onClick={() => setShowAddForm(true)}>Adaugă locație</Button>
          </Can>
        </div>

        {/* Add Location Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Adaugă Locație Nouă</h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddForm(false)}
                >
                  ✕
                </Button>
              </div>
              <AddLocationForm
                onSuccess={() => {
                  setShowAddForm(false);
                }}
                onCancel={() => setShowAddForm(false)}
              />
            </div>
          </div>
        )}

        {/* Schedule Modal */}
        {scheduleFor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Setează program pentru {scheduleFor.name}</h3>
                <Button variant="outline" size="sm" onClick={() => setScheduleFor(null)}>✕</Button>
              </div>
              <div className="space-y-3">
                {intervals.map((itv, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
                    <div>
                      <label className="text-xs text-foreground/70">Ziua</label>
                      <select
                        className="w-full text-sm bg-background border border-border rounded-md p-2"
                        value={itv.dayOfWeek}
                        onChange={(e) => setIntervals(prev => prev.map((x,i)=> i===idx? {...x, dayOfWeek: e.target.value}: x))}
                      >
                        {days.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-foreground/70">De la</label>
                      <input type="time" className="w-full text-sm bg-background border border-border rounded-md p-2" value={itv.startTime} onChange={(e)=> setIntervals(prev => prev.map((x,i)=> i===idx? {...x, startTime: e.target.value}: x))} />
                    </div>
                    <div>
                      <label className="text-xs text-foreground/70">Până la</label>
                      <input type="time" className="w-full text-sm bg-background border border-border rounded-md p-2" value={itv.endTime} onChange={(e)=> setIntervals(prev => prev.map((x,i)=> i===idx? {...x, endTime: e.target.value}: x))} />
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setIntervals(prev => prev.filter((_,i)=> i!==idx))}>Șterge</Button>
                    </div>
                  </div>
                ))}
                <div>
                  <Button variant="outline" onClick={() => setIntervals(prev => [...prev, { dayOfWeek: 'Luni', startTime: '08:00', endTime: '18:00' }])}>Adaugă interval</Button>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setScheduleFor(null)}>Anulează</Button>
                <Button
                  onClick={async () => {
                    if (!scheduleFor) return;
                    await updateSchedule.mutateAsync({ id: scheduleFor.id, data: { schedule: intervals } });
                    setScheduleFor(null);
                  }}
                  disabled={updateSchedule.isPending}
                >
                  {updateSchedule.isPending ? 'Se salvează...' : 'Salvează programul'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Manage Facilities & Amenities Modal */}
        {manageFor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Gestionează pentru {manageFor.name}</h3>
                <Button variant="outline" size="sm" onClick={() => setManageFor(null)}>✕</Button>
              </div>
              <div className="mb-4 p-3 rounded border border-border bg-muted/10">
                <p className="text-sm font-medium mb-3">Atașează facilități și comodități existente la această locație</p>
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Facilities attach */}
                  <div>
                    <p className="text-xs text-foreground/70 mb-1">Facilități</p>
                    <div className="relative">
                      <Button size="sm" variant="outline" onClick={()=> setShowFacilityPicker(v=>!v)}>
                        {showFacilityPicker ? 'Închide selecția' : 'Selectează facilități'}
                      </Button>
                      {showFacilityPicker && (
                        <div className="absolute z-50 mt-2 w-full max-h-56 overflow-auto rounded-md border border-border bg-background p-2 shadow-lg">
                          {(() => {
                            const existing = new Set<number>((manageFor.LocationFacility ?? []).map(f => f.facilityId));
                            const available = allFacilities.filter(f => !existing.has(f.id));
                            if (available.length === 0) return <div className="text-xs text-foreground/70 p-2">Nu există facilități disponibile</div>;
                            return available.map(f => {
                              const checked = attachFacilityIds.includes(f.id);
                              return (
                                <label key={f.id} className="flex items-center gap-2 p-1 rounded hover:bg-accent cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e)=>{
                                      setAttachFacilityIds(prev => e.target.checked ? [...prev, f.id] : prev.filter(x=> x!==f.id));
                                    }}
                                  />
                                  <span className="text-sm">{f.name}</span>
                                </label>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                    <div className="mt-2">
                      <Button size="sm" variant="outline" onClick={()=> setShowAddFacilityMini(v=>!v)}>
                        {showAddFacilityMini ? 'Ascunde creare facilitate' : 'Adaugă facilitate nouă'}
                      </Button>
                      {showAddFacilityMini && (
                        <div className="flex items-center gap-2 mt-2">
                          <input className="w-full text-sm bg-background border border-border rounded-md p-2" placeholder="Nume facilitate nouă" value={newFacilityName} onChange={(e)=> setNewFacilityName(e.target.value)} />
                          <Button size="sm" onClick={async ()=>{
                            if (!newFacilityName.trim()) return;
                            const created = await createFacilityMutation.mutateAsync({ name: newFacilityName.trim() });
                            setNewFacilityName("");
                            setAttachFacilityIds(prev => Array.from(new Set([...prev, created.id])));
                          }}>Adaugă</Button>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Amenities attach */}
                  <div>
                    <p className="text-xs text-foreground/70 mb-1">Comodități</p>
                    <div className="relative">
                      <Button size="sm" variant="outline" onClick={()=> setShowAmenityPicker(v=>!v)}>
                        {showAmenityPicker ? 'Închide selecția' : 'Selectează comodități'}
                      </Button>
                      {showAmenityPicker && (
                        <div className="absolute z-50 mt-2 w-full max-h-56 overflow-auto rounded-md border border-border bg-background p-2 shadow-lg">
                          {(() => {
                            const existing = new Set<number>((manageFor.LocationAmenity ?? []).map(a => a.amenityId));
                            const available = allAmenities.filter(a => !existing.has(a.id));
                            if (available.length === 0) return <div className="text-xs text-foreground/70 p-2">Nu există comodități disponibile</div>;
                            return available.map(a => {
                              const checked = attachAmenityIds.includes(a.id);
                              return (
                                <label key={a.id} className="flex items-center gap-2 p-1 rounded hover:bg-accent cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e)=>{
                                      setAttachAmenityIds(prev => e.target.checked ? [...prev, a.id] : prev.filter(x=> x!==a.id));
                                    }}
                                  />
                                  <span className="text-sm">{a.name}</span>
                                </label>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                    <div className="mt-2">
                      <Button size="sm" variant="outline" onClick={()=> setShowAddAmenityMini(v=>!v)}>
                        {showAddAmenityMini ? 'Ascunde creare comoditate' : 'Adaugă comoditate nouă'}
                      </Button>
                      {showAddAmenityMini && (
                        <div className="grid grid-cols-1 gap-2 mt-2">
                          <input className="w-full text-sm bg-background border border-border rounded-md p-2" placeholder="Nume comoditate nouă" value={newAmenityName} onChange={(e)=> setNewAmenityName(e.target.value)} />
                          <textarea className="w-full text-sm bg-background border border-border rounded-md p-2" placeholder="Descriere" value={newAmenityDesc} onChange={(e)=> setNewAmenityDesc(e.target.value)} />
                          <input type="file" className="w-full text-sm" onChange={(e)=> setNewAmenityIcon(e.target.files?.[0] ?? null)} />
                          <div className="flex justify-end">
                            <Button size="sm" onClick={async ()=>{
                              if (!newAmenityName.trim() || !newAmenityDesc.trim() || !newAmenityIcon) return;
                              const created = await createAmenityMutation.mutateAsync({ name: newAmenityName.trim(), description: newAmenityDesc.trim(), icon: newAmenityIcon });
                              setNewAmenityName(""); setNewAmenityDesc(""); setNewAmenityIcon(null);
                              setAttachAmenityIds(prev => Array.from(new Set([...prev, created.id])));
                            }}>Adaugă</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end mt-3">
                  <Button size="sm" onClick={async ()=>{
                    try {
                      const existingFacilityIds = (manageFor.LocationFacility ?? []).map(f => f.facilityId);
                      const existingAmenityIds = (manageFor.LocationAmenity ?? []).map(a => a.amenityId);
                      const facilityIds = Array.from(new Set([ ...existingFacilityIds, ...attachFacilityIds ]));
                      const amenityIds = Array.from(new Set([ ...existingAmenityIds, ...attachAmenityIds ]));
                      await updateLocationMutation.mutateAsync({ id: manageFor.id, data: { facilityIds, amenityIds } });
                      setAttachFacilityIds([]);
                      setAttachAmenityIds([]);
                      setShowFacilityPicker(false);
                      setShowAmenityPicker(false);
                      await queryClient.invalidateQueries({ queryKey: ['locations'] });
                    } catch (err: any) {
                      const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut atașa.';
                      window.alert(msg);
                    }
                  }}>Atașează la locație</Button>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Facilities */}
                <div>
                  <div className="text-sm font-medium mb-2">Facilități</div>
                  <div className="space-y-2">
                    {(manageFor.LocationFacility ?? []).length === 0 ? (
                      <div className="text-sm text-foreground/70">Nicio facilitate.</div>
                    ) : (
                      manageFor.LocationFacility!.map(f => (
                        <div key={f.id} className="flex items-center justify-between p-2 rounded border border-border">
                          {editFacilityId === f.facilityId ? (
                            <div className="flex-1 flex items-center gap-2">
                              <input className="w-full text-sm bg-background border border-border rounded-md p-2" value={editFacilityName} onChange={(e)=> setEditFacilityName(e.target.value)} />
                              <Button size="sm" variant="outline" onClick={() => { setEditFacilityId(null); setEditFacilityName(""); }}>Anulează</Button>
                              <Button size="sm" onClick={async ()=>{ if (!f.facility) return; await updateFacility(f.facility.id, { name: editFacilityName }); setEditFacilityId(null); setManageFor(prev => prev ? { ...prev, LocationFacility: prev.LocationFacility } : prev); await queryClient.invalidateQueries({ queryKey: ['locations'] }); await queryClient.invalidateQueries({ queryKey: ['facilities'] }); }}>Salvează</Button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${f.facility?.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                                <span className="text-sm">{f.facility?.name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button size="icon" variant="outline" onClick={()=> { if (!f.facility) return; setEditFacilityId(f.facility.id); setEditFacilityName(f.facility.name); }}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
                {/* Amenities */}
                <div>
                  <div className="text-sm font-medium mb-2">Comodități</div>
                  <div className="space-y-2">
                    {(manageFor.LocationAmenity ?? []).length === 0 ? (
                      <div className="text-sm text-foreground/70">Nicio comoditate.</div>
                    ) : (
                      manageFor.LocationAmenity!.map(a => (
                        <div key={a.id} className="p-2 rounded border border-border">
                          {editAmenityId === a.amenityId ? (
                            <div className="space-y-2">
                              <input className="w-full text-sm bg-background border border-border rounded-md p-2" placeholder="Nume" value={editAmenityName} onChange={(e)=> setEditAmenityName(e.target.value)} />
                              <textarea className="w-full text-sm bg-background border border-border rounded-md p-2" placeholder="Descriere" value={editAmenityDesc} onChange={(e)=> setEditAmenityDesc(e.target.value)} />
                              <input type="file" className="w-full text-sm" onChange={(e)=> setEditAmenityIcon(e.target.files?.[0] ?? null)} />
                              <div className="flex items-center gap-2 justify-end">
                                <Button size="sm" variant="outline" onClick={() => { setEditAmenityId(null); setEditAmenityName(""); setEditAmenityDesc(""); setEditAmenityIcon(null); }}>Anulează</Button>
                                <Button size="sm" onClick={async ()=>{ if (!a.amenity) return; await updateAmenity(a.amenity.id, { name: editAmenityName, description: editAmenityDesc, icon: editAmenityIcon ?? null }); setEditAmenityId(null); setManageFor(prev => prev ? { ...prev, LocationAmenity: prev.LocationAmenity } : prev); await queryClient.invalidateQueries({ queryKey: ['locations'] }); await queryClient.invalidateQueries({ queryKey: ['amenities'] }); }}>Salvează</Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${a.amenity?.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                                {toImageUrl(a.amenity?.iconUrl || null) ? (
                                  <img src={toImageUrl(a.amenity?.iconUrl || null) ?? undefined} alt={a.amenity?.name || ''} className="h-4 w-4 object-cover rounded" />
                                ) : null}
                                <div className="text-sm">{a.amenity?.name}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button size="icon" variant="outline" onClick={()=> { if (!a.amenity) return; setEditAmenityId(a.amenity.id); setEditAmenityName(a.amenity.name); setEditAmenityDesc(a.amenity.description || ''); setEditAmenityIcon(null); }}>
                                  <Pencil className="h-4 w-4" />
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
            </div>
          </div>
        )}

        {/* Locations Datatable */}
        {isLoading ? (
          <p className="text-muted-foreground">Se încarcă locațiile...</p>
        ) : (
          <DataTable
            data={locations}
            columns={[
              {
                header: "",
                accessor: "ownerId",
                render: (_value, row) => (
                  <button
                    className="p-1 rounded hover:bg-accent"
                    onClick={() => toggle(row.id)}
                    aria-label="Toggle details"
                  >
                    {expanded[row.id] ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                ),
              },
              {
                header: "Program",
                accessor: "schedule",
                render: (_value, row) => (
                  <div className="flex items-center gap-2">
                    {Array.isArray(row.schedule) && row.schedule.length > 0 ? (
                      <span className="text-xs text-foreground/70">Setat</span>
                    ) : (
                      <span className="text-xs text-foreground/70">Nesetat</span>
                    )}
                    <Can any={["update:schedule","update:location","update:any"]}>
                    <Button size="sm" variant="outline" onClick={() => setScheduleFor(row)}>
                      {Array.isArray(row.schedule) && row.schedule.length > 0 ? 'Editează' : 'Setează'}
                    </Button>
                    </Can>
                  </div>
                ),
              },
              {
                header: "Imagine",
                accessor: "imageUrl",
                render: (value) => (
                  value ? (
                    <img
                      src={toImageUrl(value) ?? undefined}
                      alt="Location"
                      className="h-12 w-12 object-cover rounded-md border border-border"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-md border border-dashed border-border" />
                  )
                ),
              },
              {
                header: "Nume",
                accessor: "name",
              },
              {
                header: "Tip",
                accessor: "type",
                render: (value) => value ?? "-",
              },
              {
                header: "Adresă",
                accessor: "address",
                render: (value) => (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{value ?? '-'}</span>
                  </div>
                ),
              },
              {
                header: "Contact",
                accessor: "contact",
                render: (value) => (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{value ?? '-'}</span>
                  </div>
                ),
              },
              {
                header: "Capacitate",
                accessor: "capacity",
                render: (value) => (
                  <div className="flex items-center gap-2">
                    <UsersIcon className="h-4 w-4 text-muted-foreground" />
                    <span>{value ?? '-'}</span>
                  </div>
                ),
              },
              {
                header: "Acțiuni",
                accessor: "id",
                render: (_value, row) => (
                  <Can any={["delete:location","delete:any"]}>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={async () => {
                      const confirmed = window.confirm(`Ștergi locația "${row.name}"?`);
                      if (!confirmed) return;
                      await deleteLocationMutation.mutateAsync(row.id);
                      await queryClient.invalidateQueries({ queryKey: ['locations'] });
                    }}
                    disabled={deleteLocationMutation.isPending}
                  >
                    {deleteLocationMutation.isPending ? 'Se șterge...' : 'Șterge'}
                  </Button>
                  </Can>
                ),
              },
            ]}
            rowExpansion={(loc) => {
              if (!expanded[loc.id]) return null;
              return (
                <div className="p-4 border border-border rounded-lg bg-card">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Descriere</p>
                      <p className="text-card-foreground">{loc.description ?? '—'}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Program</p>
                      <div className="text-card-foreground space-y-1">
                        {loc.schedule?.length
                          ? loc.schedule.map((s: any) => (
                              <div key={s.id} className="flex gap-2">
                                <span className="min-w-[120px]">{s.dayOfWeek}</span>
                                <span>
                                  {s.startTime} - {s.endTime}
                                </span>
                              </div>
                            ))
                          : '—'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Meniu</p>
                      {editMenuForId === loc.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            className="w-full text-sm bg-background border border-border rounded-md p-2"
                            placeholder="https://exemplu.ro/meniu"
                            value={editMenuUrl}
                            onChange={(e)=> setEditMenuUrl(e.target.value)}
                          />
                          <Button size="sm" variant="outline" onClick={()=> { setEditMenuForId(null); setEditMenuUrl(""); }}>Anulează</Button>
                          <Button size="sm"
                            onClick={async ()=>{
                              try {
                                await updateLocationMutation.mutateAsync({ id: loc.id, data: { meniuUrl: editMenuUrl || undefined } });
                                setEditMenuForId(null);
                                setEditMenuUrl("");
                              } catch (err: any) {
                                const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut actualiza meniuUrl.';
                                window.alert(msg);
                              }
                            }}
                            disabled={updateLocationMutation.isPending}
                          >
                            {updateLocationMutation.isPending ? 'Se salvează...' : 'Salvează'}
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          {loc.meniuUrl ? (
                            <a href={loc.meniuUrl} target="_blank" rel="noreferrer" className="text-primary underline break-all">{loc.meniuUrl}</a>
                          ) : (
                            <span className="text-sm text-foreground/70">—</span>
                          )}
                          <Can any={["update:location","update:any"]}>
                            <Button size="sm" variant="outline" onClick={()=> { setEditMenuForId(loc.id); setEditMenuUrl(loc.meniuUrl || ""); }}>Editează</Button>
                          </Can>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      {toImageUrl(loc.imageUrl) ? (
                        <img
                          src={toImageUrl(loc.imageUrl) ?? undefined}
                          alt={loc.name}
                          className="w-full max-w-xl rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="w-full max-w-xl h-40 rounded-lg border border-dashed border-border" />
                      )}
                    </div>
                    <LocationGallery id={loc.id} toImageUrl={toImageUrl} />
                    <div className="space-y-2 md:col-span-2">
                      <p className="text-sm text-muted-foreground">Facilități</p>
                      <div className="flex flex-wrap gap-2">
                        {(loc.LocationFacility?.length ?? 0) > 0
                          ? (loc.LocationFacility ?? []).map((f: any) => {
                              const canToggle = has("update:facility") || has("update:any");
                              return (
                                <button
                                  key={f.id}
                                  className={`text-xs px-2 py-1 rounded border border-border inline-flex items-center gap-2 ${canToggle ? 'hover:bg-accent/50 cursor-pointer' : 'opacity-70 cursor-not-allowed'}`}
                                  onClick={async () => {
                                    if (!canToggle) return;
                                    if (!f.facility) return;
                                    await toggleFacility.mutateAsync({ locationId: loc.id, facilityId: f.facility.id });
                                  }}
                                  disabled={toggleFacility.isPending || !canToggle}
                                  title={canToggle ? ((f.isActive ?? f.facility?.isActive) ? 'Dezactivează' : 'Activează') : 'Nu ai permisiune'}
                                >
                                  <span
                                    className={`h-2 w-2 rounded-full ${(f.isActive ?? f.facility?.isActive) ? 'bg-green-500' : 'bg-red-500'}`}
                                    aria-label={f.facility?.isActive ? 'activ' : 'inactiv'}
                                  />
                                  {f.facility?.name}
                                </button>
                              );
                            })
                          : '—'}
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <p className="text-sm text-muted-foreground">Comodități</p>
                      <div className="flex flex-wrap gap-2">
                        {(loc.LocationAmenity?.length ?? 0) > 0
                          ? (loc.LocationAmenity ?? []).map((a: any) => {
                              const canToggle = has("update:amenity") || has("update:any");
                              return (
                                <button
                                  key={a.id}
                                  className={`text-xs px-2 py-1 rounded border border-border inline-flex items-center gap-2 ${canToggle ? 'hover:bg-accent/50 cursor-pointer' : 'opacity-70 cursor-not-allowed'}`}
                                  onClick={async () => {
                                    if (!canToggle) return;
                                    if (!a.amenity) return;
                                    await toggleAmenity.mutateAsync({ locationId: loc.id, amenityId: a.amenity.id });
                                  }}
                                  disabled={toggleAmenity.isPending || !canToggle}
                                  title={canToggle ? ((a.isActive ?? a.amenity?.isActive) ? 'Dezactivează' : 'Activează') : 'Nu ai permisiune'}
                                >
                                  <span
                                    className={`h-2 w-2 rounded-full ${(a.isActive ?? a.amenity?.isActive) ? 'bg-green-500' : 'bg-red-500'}`}
                                    aria-label={a.amenity?.isActive ? 'activ' : 'inactiv'}
                                  />
                                  {toImageUrl(a.amenity?.iconUrl) ? (
                                    <img
                                      src={toImageUrl(a.amenity?.iconUrl) ?? undefined}
                                      alt={a.amenity?.name || 'Amenity'}
                                      className="h-4 w-4 object-cover rounded"
                                    />
                                  ) : null}
                                  {a.amenity?.name}
                                </button>
                              );
                            })
                          : '—'}
                      </div>
                    </div>
                    <div className="mt-2 md:col-span-2 flex justify-end">
                      <Can any={["update:facility","update:amenity","update:any"]}>
                        <Button variant="outline" onClick={() => setManageFor(loc)}>
                          Gestionează facilități și comodități
                        </Button>
                      </Can>
                    </div>
                  </div>
                </div>
              );
            }}
          />
        )}

        {/* Empty State */}
        {!isLoading && locations.length === 0 && (
          <div className="text-center py-12 space-y-4">
            <UtensilsCrossed className="h-16 w-16 text-muted-foreground mx-auto" />
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Nu există locații</h3>
              <p className="text-muted-foreground">
                Adaugă prima locație!
              </p>
            </div>
            <Can any={["create:location","create:any"]}>
              <Button onClick={() => setShowAddForm(true)}>Adaugă prima locație</Button>
            </Can>
          </div>
        )}
      </div>
    </div>
  );
}
