const PERMISSION_GROUPS = [
  {
    key: "read",
    label: "Read",
    color: "border-blue-500 bg-blue-500/10 text-blue-600",
  },
  {
    key: "create",
    label: "Create",
    color: "border-emerald-500 bg-emerald-500/10 text-emerald-600",
  },
  {
    key: "update",
    label: "Update",
    color: "border-amber-500 bg-amber-500/10 text-amber-700",
  },
  {
    key: "delete",
    label: "Delete",
    color: "border-rose-500 bg-rose-500/10 text-rose-600",
  },
];

function groupPermissions(permissions: string[]) {
  return permissions.reduce((acc: Record<string, string[]>, perm) => {
    const [actionRaw, resourceRaw] = (perm || "").split(":");
    const action = (actionRaw || "other").toLowerCase();
    const resource = resourceRaw || perm;
    acc[action] = acc[action] || [];
    if (!acc[action].includes(resource)) acc[action].push(resource);
    return acc;
  }, {});
}

export default function PermissionsByCategory({
  permissions,
}: {
  permissions: string[];
}) {
  const grouped = groupPermissions(permissions ?? []);

  const otherKeys = Object.keys(grouped).filter(
    (key) => !PERMISSION_GROUPS.some((group) => group.key === key)
  );

  if (!permissions?.length) {
    return (
      <div className="text-xs text-muted-foreground mt-1">Fără permisiuni</div>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      {PERMISSION_GROUPS.map((group) =>
        grouped[group.key]?.length ? (
          <div key={group.key}>
            <div className="text-xs font-semibold text-foreground/80 mb-1">
              {group.label}
            </div>
            <div className="flex flex-wrap gap-2">
              {grouped[group.key].map((resource) => (
                <span
                  key={group.key + resource}
                  className={`px-2 py-0.5 text-xs rounded border ${group.color}`}
                >
                  {resource}
                </span>
              ))}
            </div>
          </div>
        ) : null
      )}
      {otherKeys.map((key) => (
        <div key={key}>
          <div className="text-xs font-semibold text-foreground/80 mb-1">
            {key}
          </div>
          <div className="flex flex-wrap gap-2">
            {grouped[key].map((resource) => (
              <span
                key={key + resource}
                className="px-2 py-0.5 text-xs rounded border border-border bg-accent/20"
              >
                {resource}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
