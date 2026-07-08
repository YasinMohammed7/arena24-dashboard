import {
  Calendar,
  Home,
  UtensilsCrossed,
  Users,
  Shield,
  ShieldCheck,
  Building2,
  Tag,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";
import { useLogoutUser } from "@/api/queries/auth";
import { useBusiness } from "@/hooks/use-business";
import { useAuth } from "@/hooks/use-auth";
import { useUserById } from "@/api/queries/users";

interface SidebarLink {
  id: number;
  label: string;
  path: string;
  icon: React.ReactNode;
  requiredRoles?: string[];
}

const topLinks: SidebarLink[] = [
  {
    id: 1,
    label: "Acasa",
    path: "/home",
    icon: <Home />,
  },
  {
    id: 2,
    label: "Evenimente",
    path: "/events",
    icon: <Calendar />,
  },
  {
    id: 3,
    label: "Locatii",
    path: "/locations",
    icon: <UtensilsCrossed />,
  },
  {
    id: 4,
    label: "Oferte",
    path: "/offers",
    icon: <Tag />,
  },
  {
    id: 5,
    label: "Business",
    path: "/business",
    icon: <Building2 />,
  },
  {
    id: 6,
    label: "Utilizatori",
    path: "/users",
    icon: <Users />,
  },
  {
    id: 7,
    label: "Roluri",
    path: "/roles",
    icon: <Shield />,
    requiredRoles: ["PLATFORM_ROOT", "PLATFORM_ADMIN"],
  },
  {
    id: 8,
    label: "Permisiuni",
    path: "/permissions",
    icon: <ShieldCheck />,
    requiredRoles: ["PLATFORM_ROOT", "PLATFORM_ADMIN"],
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { mutateAsync: logoutUser, isPending } = useLogoutUser();
  const { businesses, selectedBusinessId, setSelectedBusinessId, loading } =
    useBusiness();
  const { user } = useAuth();
  const { data: userData } = useUserById(
    user?.id ? String(user.id) : undefined
  );
  const userRoles = userData?.roles ?? [];

  const visibleLinks = topLinks.filter((link) => {
    if (!link.requiredRoles || link.requiredRoles.length === 0) return true;
    return link.requiredRoles.some((role) => userRoles.includes(role));
  });
  return (
    <aside className="fixed top-[60px] z-30 hidden h-[calc(100vh-60px)] w-full shrink-0 md:sticky md:block p-4 bg-background border-r border-border">
      <div className="h-full flex flex-col">
        <div className="flex flex-col gap-2 mb-4 flex-1">
          {visibleLinks.map((link) => (
            <NavLink
              key={link.id}
              to={link.path}
              className={({ isActive }) =>
                cn([
                  "flex items-center justify-between text-foreground/80 text-sm font-normal p-2 rounded-md transition-all duration-150 ease-in border border-transparent",
                  "focus-visible:outline focus-visible:-outline-offset-1 focus-visible:outline-ring",
                  isActive
                    ? "bg-accent text-accent-foreground font-bold"
                    : "hover:bg-accent/50 hover:text-accent-foreground",
                ])
              }
            >
              <div className="flex items-center gap-3">
                {link.icon}
                <p>{link.label}</p>
              </div>
            </NavLink>
          ))}
        </div>
        {/* Business selector */}
        <div className="mb-2">
          {loading ? (
            <div className="w-full flex items-center justify-between p-2 rounded-md border border-border text-sm text-foreground/70">
              <span>Se încarcă business-urile...</span>
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : (
            <div className="w-full p-2 rounded-md border border-border">
              <div className="text-xs text-foreground/70 mb-2">
                Business curent
              </div>
              <select
                className="w-full text-sm bg-background border border-border rounded-md p-2"
                value={selectedBusinessId ?? ""}
                onChange={(e) => setSelectedBusinessId(Number(e.target.value))}
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="mt-auto">
          <Button
            variant="ghost"
            className="w-full justify-start text-foreground/80 hover:text-foreground"
            onClick={async () => {
              await logoutUser();
              navigate("/login");
            }}
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4 mr-2" />
            )}
            Deconectare
          </Button>
        </div>
      </div>
    </aside>
  );
}
