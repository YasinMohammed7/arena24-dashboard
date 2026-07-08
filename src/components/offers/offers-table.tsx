import { useState, Fragment, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tag,
  Trash2,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Loader2,
  Calendar,
  Percent,
} from "lucide-react";
import type { Offer } from "@/types/offers";
import { useDeleteOffer } from "@/api/queries/offers";
import CreateOfferDialog from "./create-offer-dialog";

interface OffersTableProps {
  offers: Offer[];
  locationId: number;
  categoryId: number;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("ro-RO");
}

export default function OffersTable({
  offers,
  locationId,
  categoryId,
}: OffersTableProps) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const deleteMutation = useDeleteOffer();

  const toggle = (id: number) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync(id);
  };

  const activeOffers = useMemo(
    () => offers.filter((o) => o.isActive),
    [offers]
  );
  const inactiveOffers = useMemo(
    () => offers.filter((o) => !o.isActive),
    [offers]
  );

  const renderTable = (filteredOffers: Offer[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10" />
          <TableHead>Nume</TableHead>
          <TableHead>Perioadă</TableHead>
          <TableHead>Reducere</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right w-[80px]">Acțiuni</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredOffers.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={6}
              className="text-center text-muted-foreground py-8"
            >
              Nu există oferte în această categorie.
            </TableCell>
          </TableRow>
        ) : (
          filteredOffers.map((offer) => {
            const open = expanded[offer.id];

            return (
              <Fragment key={offer.id}>
                <TableRow
                  className="cursor-pointer hover:bg-accent/50"
                  onClick={() => toggle(offer.id)}
                >
                  <TableCell>
                    {open ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="truncate">{offer.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(offer.startDate)} -{" "}
                      {formatDate(offer.endDate)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {offer.discount ? (
                      <Badge variant="secondary" className="text-xs">
                        <Percent className="h-3 w-3 mr-0.5" />
                        {offer.discount}%
                      </Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={offer.isActive ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {offer.isActive ? "Activă" : "Inactivă"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div
                      className="flex items-center justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <CreateOfferDialog
                        categoryId={categoryId}
                        locationId={locationId}
                        offer={offer}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (
                            window.confirm(`Ștergi oferta "${offer.name}"?`)
                          ) {
                            handleDelete(offer.id);
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                {open && (
                  <TableRow key={`${offer.id}-details`}>
                    <TableCell colSpan={6} className="bg-muted/30 p-4">
                      <div className="space-y-3">
                        {offer.description && (
                          <p className="text-sm text-muted-foreground">
                            {offer.description}
                          </p>
                        )}
                        {offer.image && (
                          <img
                            src={offer.image}
                            alt={offer.name}
                            className="max-h-40 rounded object-cover"
                          />
                        )}
                        <div className="text-sm text-muted-foreground">
                          Locație: {offer.location?.name || "—"} · Categorie:{" "}
                          {offer.category?.name || "—"}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })
        )}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => navigate(`/offers/${locationId}`)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Înapoi la categorii
        </Button>
        <CreateOfferDialog categoryId={categoryId} locationId={locationId} />
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeOffers.length})
          </TabsTrigger>
          <TabsTrigger value="inactive">
            Inactive ({inactiveOffers.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="mt-4">
          {renderTable(activeOffers)}
        </TabsContent>
        <TabsContent value="inactive" className="mt-4">
          {renderTable(inactiveOffers)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
