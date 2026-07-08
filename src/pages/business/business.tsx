import { useMyBusinesses, useDeleteBusiness } from "@/api/queries/business";
import { useBusiness } from "@/hooks/use-business";
import BusinessTable from "@/components/business/business-table";
import CreateBusinessDialog from "@/components/business/create-business-dialog";

export default function BusinessPage() {
  const { data: businesses, isLoading, error } = useMyBusinesses();
  const deleteMutation = useDeleteBusiness();
  const { setSelectedBusinessId, selectedBusinessId } = useBusiness();

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync(id);
    if (selectedBusinessId === id) {
      setSelectedBusinessId(null);
    }
  };

  if (isLoading) {
    return <div className="p-6">Se încarcă business-urile...</div>;
  }

  if (error) {
    return (
      <div className="p-6 text-red-500">
        Eroare la încărcarea business-urilor.
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Business-uri</h1>
        <CreateBusinessDialog />
      </div>

      <div className="rounded-md border">
        <BusinessTable
          businesses={businesses ?? []}
          onDelete={handleDelete}
          isDeleting={deleteMutation.isPending}
        />
      </div>
    </div>
  );
}
