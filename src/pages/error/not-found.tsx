import { Button } from "@/components/ui/button";
import { Home, ArrowLeft, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        {/* 404 Number */}
        <div className="space-y-4">
          <h1 className="text-9xl font-bold text-primary/20 select-none">
            404
          </h1>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">
              Pagina nu a fost găsită
            </h2>
            <p className="text-muted-foreground">
              Ne pare rău, dar pagina pe care o căutați nu există sau a fost
              mutată.
            </p>
          </div>
        </div>

        {/* Search Icon Decoration */}
        <div className="flex justify-center">
          <div className="relative">
            <Search className="h-24 w-24 text-muted-foreground/30" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="w-full sm:w-auto">
              <Link to="/home" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Acasă
              </Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Înapoi
            </Button>
          </div>

          {/* Helpful Links */}
          <div className="text-sm text-muted-foreground space-y-1">
            <p>Sau încercați una din aceste pagini:</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/home" className="text-primary hover:underline">
                Acasă
              </Link>
              <span>•</span>
              <Link to="/events" className="text-primary hover:underline">
                Evenimente
              </Link>
              <span>•</span>
              <Link to="/locations" className="text-primary hover:underline">
                Locații
              </Link>
              <span>•</span>
              <Link to="/login" className="text-primary hover:underline">
                Autentificare
              </Link>
              <span>•</span>
              <Link to="/register" className="text-primary hover:underline">
                Înregistrare
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
