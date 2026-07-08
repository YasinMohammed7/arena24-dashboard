import { useRoles, useDeleteRole } from "@/api/queries/roles";
import RolesTable from "@/components/roles/roles-table";
import CreateRoleDialog from "@/components/roles/create-role-dialog";

export default function RolesPage() {
  const { data: roles, isLoading, error } = useRoles();
  const deleteRoleMutation = useDeleteRole();

  const handleDelete = (id: string) => {
    deleteRoleMutation.mutateAsync(id);
  };

  if (isLoading) {
    return <div className="p-6">Se încarcă rolurile...</div>;
  }

  if (error) {
    return (
      <div className="p-6 text-red-500">Eroare la încărcarea rolurilor.</div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Roluri</h1>
        <CreateRoleDialog />
      </div>

      <div className="rounded-md border">
        <RolesTable
          roles={roles ?? []}
          onDelete={handleDelete}
          isDeleting={deleteRoleMutation.isPending}
        />
      </div>
    </div>
  );
}
