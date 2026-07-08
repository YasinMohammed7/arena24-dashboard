import { useUsers } from "@/api/queries/users";
import UserCard from "@/components/users/user-card";

export default function UsersPage() {
  const { data: users, isLoading, error } = useUsers();

  if (isLoading) return <div className="p-6">Se încarcă utilizatorii...</div>;
  if (error)
    return (
      <div className="p-6 text-red-500">
        Eroare la încărcarea utilizatorilor.
      </div>
    );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Utilizatori</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(users ?? []).map((user) => (
          <UserCard
            key={user.id}
            userId={user.id}
            name={user.name ?? `User #${user.id}`}
            email={user.email ?? ""}
            roles={user.roles ?? []}
            permissions={user.permissions ?? []}
          />
        ))}
      </div>
    </div>
  );
}
