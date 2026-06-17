import { ArrowLeft, Users as UsersIcon, Calendar, User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/ui/datatable";
import { useMemo, useState } from "react";
import { useEventReservations, useEvents, useUpdateReservation, useDeleteReservation } from "@/api/queries/locations";
import { useParams, useNavigate } from "react-router-dom";
import api from "@/api/axios-config";
import { useQueryClient } from "@tanstack/react-query";

export default function Rezervari() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [editingStatusFor, setEditingStatusFor] = useState<number | null>(null);
  const [fabAt, setFabAt] = useState<{ id: number; x: number; y: number } | null>(null);
  
  const { data: reservationsData, isLoading } = useEventReservations(Number(eventId));
  const { data: eventsData } = useEvents();
  
  const reservations = reservationsData ?? [];
  const events = eventsData ?? [];
  
  const currentEvent = useMemo(() => {
    return events.find(e => e.id === Number(eventId));
  }, [events, eventId]);
  
  const toggle = (id: number) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  async function updateStatus(reservationId: number, status: 'pending' | 'confirmed' | 'cancelled') {
    const base = String(status).trim().toLowerCase();
    const candidates: string[] = base === 'cancelled'
      ? ['cancelled', 'canceled', 'CANCELLED']
      : base === 'confirmed'
      ? ['confirmed', 'CONFIRMED']
      : ['pending', 'PENDING'];

    let lastError: any = null;
    for (const candidate of candidates) {
      try {
        await api.patch(`/api/business/reservation/${reservationId}`, { status: candidate }, { headers: { 'Content-Type': 'application/json' } });
        setEditingStatusFor(null);
        setFabAt(null);
        await queryClient.invalidateQueries({ queryKey: ['event-reservations', Number(eventId)] });
        return;
      } catch (err: any) {
        lastError = err;
        // Try next candidate
      }
    }
    const msg = lastError?.response?.data?.message || lastError?.message || 'Nu s-a putut actualiza statusul.';
    window.alert(msg);
  }

  const updateReservation = useUpdateReservation();
  const deleteReservation = useDeleteReservation(Number(eventId));
  const [inlineEdits, setInlineEdits] = useState<Record<number, { peopleCount: string; details: string }>>({});

  const startEdit = (id: number, current: { peopleCount?: number; details?: string }) => {
    setInlineEdits(prev => ({
      ...prev,
      [id]: {
        peopleCount: String(current.peopleCount ?? ''),
        details: String(current.details ?? ''),
      },
    }));
  };

  const cancelEdit = (id: number) => {
    setInlineEdits(prev => {
      const { [id]: _omit, ...rest } = prev;
      return rest;
    });
  };

  const saveEdit = async (id: number) => {
    const data = inlineEdits[id];
    if (!data) return;
    const peopleCountNum = data.peopleCount.trim() ? Number(data.peopleCount.replace(/\D/g, '')) : undefined;
    try {
      await updateReservation.mutateAsync({ id, data: { peopleCount: peopleCountNum, details: data.details } });
      cancelEdit(id);
      await queryClient.invalidateQueries({ queryKey: ['event-reservations', Number(eventId)] });
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Nu s-a putut actualiza rezervarea.';
      window.alert(msg);
    }
  };

  if (!eventId) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold">ID eveniment invalid</h3>
          <p className="text-muted-foreground">Nu s-a specificat un ID valid pentru eveniment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Înapoi
            </Button>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <UsersIcon className="h-8 w-8 text-primary" />
              Rezervări {currentEvent ? `"${currentEvent.name}"` : `eveniment #${eventId}`}
            </h1>
          </div>
          <p className="text-muted-foreground">
            {currentEvent 
              ? `Vezi toate rezervările pentru evenimentul "${currentEvent.name}"`
              : `Vezi toate rezervările pentru acest eveniment`
            }
          </p>
        </div>

        {/* Reservations Datatable */}
        {isLoading ? (
          <p className="text-muted-foreground mt-10">Se încarcă rezervările...</p>
        ) : (
          <div className="pt-16">
            <DataTable
              data={reservations}
              columns={[
                {
                  header: "",
                  accessor: "id",
                  render: (_value, row) => (
                    <button className="p-1 rounded hover:bg-accent" onClick={() => toggle(row.id)} aria-label="Toggle details">
                      {expanded[row.id] ? <ArrowRight className="h-4 w-4 rotate-90" /> : <ArrowRight className="h-4 w-4" />}
                    </button>
                  ),
                },
                {
                  header: "ID",
                  accessor: "id",
                  render: (value) => `#${value}`,
                },
                {
                  header: "Utilizator",
                  accessor: "user",
                  render: (value) => (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{value?.name || value?.email || '—'}</span>
                    </div>
                  ),
                },
                {
                  header: "Număr persoane",
                  accessor: "peopleCount",
                  render: (value, row) => (
                    inlineEdits[row.id] ? (
                      <input
                        className="w-24 text-sm bg-background border border-border rounded-md p-1"
                        value={inlineEdits[row.id].peopleCount}
                        onChange={(e)=> setInlineEdits(prev => ({ ...prev, [row.id]: { ...prev[row.id], peopleCount: e.target.value } }))}
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <UsersIcon className="h-4 w-4 text-muted-foreground" />
                        <span>{value || '—'}</span>
                      </div>
                    )
                  ),
                },
                {
                  header: "Data rezervării",
                  accessor: "createdAt",
                  render: (value) => new Date(value).toLocaleDateString("ro-RO"),
                },
                {
                  header: "Status",
                  accessor: "status",
                  render: (value, row) => (
                    <div className="relative inline-block">
                      {/* Trigger pill */}
                      <button
                        className={`text-xs px-3 py-1 rounded-full border flex items-center gap-1 ${
                          value === 'confirmed' ? 'bg-green-100 text-green-800 border-green-200' :
                          value === 'pending' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                          value === 'cancelled' ? 'bg-red-100 text-red-800 border-red-200' :
                          'bg-gray-100 text-gray-800 border-gray-200'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                          setEditingStatusFor(prev => (prev === row.id ? null : row.id));
                          if (editingStatusFor === row.id) {
                            setFabAt(null);
                          } else {
                            setFabAt({ id: row.id, x: rect.left + rect.width / 2, y: rect.top - 8 });
                          }
                        }}
                        aria-label="Modifică status"
                      >
                        {value === 'confirmed' ? 'Confirmată' : value === 'pending' ? 'În așteptare' : value === 'cancelled' ? 'Anulată' : value || '—'}
                      </button>
                    </div>
                  ),
                },
                {
                  header: "",
                  accessor: "id",
                  render: (_value, row) => (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Ștergi rezervarea #${row.id}?`)) {
                          deleteReservation.mutate(row.id);
                        }
                      }}
                      disabled={deleteReservation.isPending}
                    >
                      Șterge
                    </Button>
                  ),
                },
              ]}
              rowExpansion={(reservation) => {
                if (!expanded[reservation.id]) return null;
                const isEditing = !!inlineEdits[reservation.id];
                return (
                  <div className="p-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Utilizator</p>
                        <div className="text-card-foreground space-y-1">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>{reservation.user?.name || '—'}</span>
                          </div>
                          <div className="text-sm text-foreground/70">{reservation.user?.email || '—'}</div>
                          <div className="text-sm text-foreground/70">{reservation.user?.phone || '—'}</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Data rezervării</p>
                        <div className="text-card-foreground space-y-1">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>{new Date(reservation.createdAt).toLocaleDateString("ro-RO")}</span>
                          </div>
                          <div className="text-sm text-foreground/70">
                            {new Date(reservation.createdAt).toLocaleTimeString("ro-RO")}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Status</p>
                        <p className="text-card-foreground">
                          {reservation.status === 'confirmed' ? 'Confirmată' :
                           reservation.status === 'pending' ? 'În așteptare' :
                           reservation.status === 'cancelled' ? 'Anulată' :
                           reservation.status || '—'}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Număr persoane</p>
                        {isEditing ? (
                          <input
                            className="w-32 text-sm bg-background border border-border rounded-md p-2"
                            value={inlineEdits[reservation.id].peopleCount}
                            onChange={(e)=> setInlineEdits(prev => ({ ...prev, [reservation.id]: { ...prev[reservation.id], peopleCount: e.target.value } }))}
                          />
                        ) : (
                          <div className="text-card-foreground space-y-1">
                            <div className="flex items-center gap-2">
                              <UsersIcon className="h-4 w-4 text-muted-foreground" />
                              <span>{reservation.peopleCount || '—'}</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Observații</p>
                        {isEditing ? (
                          <textarea
                            className="w-full text-sm bg-background border border-border rounded-md p-2"
                            value={inlineEdits[reservation.id].details}
                            onChange={(e)=> setInlineEdits(prev => ({ ...prev, [reservation.id]: { ...prev[reservation.id], details: e.target.value } }))}
                          />
                        ) : (
                          <p className="text-card-foreground">{reservation.details || '—'}</p>
                        )}
                      </div>
                      {reservation.additionalInfo && (
                        <div className="space-y-2 md:col-span-2">
                          <p className="text-sm text-muted-foreground">Informații suplimentare</p>
                          <p className="text-card-foreground">{reservation.additionalInfo}</p>
                        </div>
                      )}
                      <div className="md:col-span-2 flex justify-between gap-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            if (window.confirm(`Ștergi rezervarea #${reservation.id}?`)) {
                              deleteReservation.mutate(reservation.id);
                            }
                          }}
                          disabled={deleteReservation.isPending}
                        >
                          Șterge
                        </Button>
                        <div className="flex gap-2">
                          {isEditing ? (
                            <>
                              <Button variant="outline" size="sm" onClick={() => cancelEdit(reservation.id)}>Anulează</Button>
                              <Button size="sm" onClick={() => void saveEdit(reservation.id)} disabled={updateReservation.isPending}>
                                {updateReservation.isPending ? 'Se salvează...' : 'Salvează'}
                              </Button>
                            </>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => startEdit(reservation.id, { peopleCount: reservation.peopleCount, details: reservation.details })}>Editează</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
          </div>
        )}

        {/* Overlay FAB */}
        {editingStatusFor && fabAt && (
          <div
            className="fixed inset-0 z-[9999]"
            onClick={() => { setEditingStatusFor(null); setFabAt(null); }}
          >
            <div
              className="absolute"
              style={{ left: fabAt.x, top: fabAt.y, transform: 'translate(-50%, -100%)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 bg-background/95 backdrop-blur-sm px-3 py-2 rounded-full border border-border shadow-xl">
                <button
                  className="h-8 w-8 rounded-full flex items-center justify-center border bg-green-100 text-green-700 border-green-200 hover:bg-green-200"
                  title="Confirmată"
                  onClick={() => void updateStatus(editingStatusFor, 'confirmed')}
                >
                  ✓
                </button>
                <button
                  className="h-8 w-8 rounded-full flex items-center justify-center border bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-200"
                  title="În așteptare"
                  onClick={() => void updateStatus(editingStatusFor, 'pending')}
                >
                  ⏳
                </button>
                <button
                  className="h-8 w-8 rounded-full flex items-center justify-center border bg-red-100 text-red-700 border-red-200 hover:bg-red-200"
                  title="Anulată"
                  onClick={() => void updateStatus(editingStatusFor, 'cancelled')}
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && reservations.length === 0 && (
          <div className="text-center py-12 space-y-4 mt-6">
            <UsersIcon className="h-16 w-16 text-muted-foreground mx-auto" />
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Nu există rezervări</h3>
              <p className="text-muted-foreground">Acest eveniment nu are încă rezervări.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
