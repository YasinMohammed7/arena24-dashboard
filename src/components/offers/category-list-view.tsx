import { useOfferCategories } from "@/api/queries/offer-categories";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CreateCategoryDialog from "./create-category-dialog";

interface CategoryListViewProps {
  locationId: number;
}

export default function CategoryListView({
  locationId,
}: CategoryListViewProps) {
  const { data: categories, isLoading } = useOfferCategories();
  const navigate = useNavigate();

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="ghost" onClick={() => navigate("/offers")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Înapoi
          </Button>
          <h1 className="text-2xl font-bold mt-2">Categorii oferte</h1>
          <p className="text-sm text-muted-foreground">
            Locație ID #{locationId}
          </p>
        </div>
        <CreateCategoryDialog />
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Se încarcă categoriile...</p>
      ) : !categories?.data?.length ? (
        <div className="text-center py-12 text-muted-foreground">
          Nu există categorii încă.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.data.map((cat) => (
            <button
              key={cat.id}
              className="p-4 rounded-lg border border-border text-left hover:bg-accent/50 transition-colors"
              onClick={() =>
                navigate(`/offers/${locationId}/category/${cat.id}`)
              }
            >
              <div className="font-medium">{cat.name}</div>
              <div className="text-sm text-muted-foreground mt-1">
                {cat.offerCount} oferte
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
