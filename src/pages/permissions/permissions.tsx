import { usePermissions } from "@/api/queries/permissions";
import PermissionsTable from "@/components/permissions/permissions-table";
import CreatePermissionDialog from "@/components/permissions/create-permission-dialog";

export default function PermissionsPage() {
  const { data: permissions, isLoading, error } = usePermissions();

  if (isLoading) {
    return <div className="p-6">Se încarcă permisiunile...</div>;
  }

  if (error) {
    return (
      <div className="p-6 text-red-500">
        Eroare la încărcarea permisiunilor.
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Permisiuni</h1>
        <CreatePermissionDialog />
      </div>

      <div className="rounded-md border">
        <PermissionsTable permissions={permissions ?? []} />
      </div>
    </div>
  );
}
