import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import type { Business } from "@/types/business";
import EditBusinessDialog from "./edit-business-dialog";

interface BusinessTableProps {
  businesses: Business[];
  onDelete: (id: number) => void;
  isDeleting: boolean;
}

export default function BusinessTable({
  businesses,
  onDelete,
  isDeleting,
}: BusinessTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[250px]">Nume</TableHead>
          <TableHead>Descriere</TableHead>
          <TableHead className="w-[110px]">Creat la</TableHead>
          <TableHead className="w-[100px] text-right">Acțiuni</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {businesses.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={4}
              className="text-center text-muted-foreground py-8"
            >
              Nu ai business-uri încă.
            </TableCell>
          </TableRow>
        ) : (
          businesses.map((b) => (
            <TableRow key={b.id}>
              <TableCell className="font-medium">{b.name}</TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {b.description || "—"}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(b.createdAt).toLocaleDateString("ro-RO")}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <EditBusinessDialog business={b} />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (window.confirm(`Ștergi business-ul "${b.name}"?`)) {
                        onDelete(b.id);
                      }
                    }}
                    disabled={isDeleting}
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    )}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
