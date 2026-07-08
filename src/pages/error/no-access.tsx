import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "react-router-dom";

export default function NoAccessPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full border border-border rounded-lg p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Acces restricționat</h1>
        <p className="text-sm text-muted-foreground">
          Contul tău are doar rolul CLIENT_USER și nu are încă permisiuni pentru
          dashboard. Te rugăm să aștepți ca un Business Owner sau Platform Admin
          să îți asigneze un rol cu acces.
        </p>
        <div className="mt-4">
          <Button
            variant="outline"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            Delogare
          </Button>
        </div>
      </div>
    </div>
  );
}
