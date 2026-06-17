import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useCreateLocation,
  useCreateFacility,
  useCreateAmenity,
  useFacilities,
  useAmenities,
  useBusinesses,
} from "@/api/queries/locations";
import { useAuth } from "@/context/auth-context";
import { Loader2, Plus, X } from "lucide-react";

const experienceOptions = [
  "Fine Dining & Cocktail",
  "Casual Dining",
  "Fast Casual",
  "Street Food",
  "Cafe & Bistro",
  "Pub & Grill",
  "Wine Bar",
  "Cocktail Bar",
  "Beer Garden",
  "Rooftop Bar",
  "Sports Bar",
  "Karaoke Bar",
  "Live Music Venue",
  "Nightclub",
  "Lounge",
  "Brewery",
  "Distillery",
  "Winery",
];

const locationSchema = z.object({
  type: z.enum(["restaurant", "bar"]),
  name: z.string().min(1, "Numele este obligatoriu"),
  address: z.string().min(1, "Adresa este obligatorie"),
  contact: z.string().min(1, "Contactul este obligatoriu"),
  capacity: z.number().min(1, "Capacitatea trebuie să fie mai mare decât 0"),
  latitude: z
    .number()
    .min(-90)
    .max(90, "Latitudinea trebuie să fie între -90 și 90"),
  longitude: z
    .number()
    .min(-180)
    .max(180, "Longitudinea trebuie să fie între -180 și 180"),
  experience: z.string().min(1, "Experiența este obligatorie"),
  description: z.string().min(1, "Descrierea este obligatorie"),
  businessId: z.number().min(1, "Business-ul este obligatoriu"),
  facilityIds: z.array(z.number()),
  amenityIds: z.array(z.number()),
  meniuUrl: z.string().url("URL invalid").optional().or(z.literal("")),
});

type LocationFormData = z.infer<typeof locationSchema>;

interface AddLocationFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  onCreated?: (locationId: number) => void;
}

export default function AddLocationForm({
  onSuccess,
  onCancel,
  onCreated,
}: AddLocationFormProps) {
  const { user } = useAuth();
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [showAddFacility, setShowAddFacility] = useState(false);
  const [showAddAmenity, setShowAddAmenity] = useState(false);
  const [newFacilityName, setNewFacilityName] = useState("");
  const [newAmenityName, setNewAmenityName] = useState("");
  const [newAmenityDescription, setNewAmenityDescription] = useState("");
  const [newAmenityIcon, setNewAmenityIcon] = useState<File | null>(null);

  const { data: facilities = [] } = useFacilities();
  const { data: amenities = [] } = useAmenities();
  const {
    data: businesses = [],
    isLoading: businessesLoading,
    error: businessesError,
  } = useBusinesses();
  const createLocationMutation = useCreateLocation();
  const createFacilityMutation = useCreateFacility();
  const createAmenityMutation = useCreateAmenity();

  const form = useForm<LocationFormData>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      type: "restaurant",
      name: "",
      address: "",
      contact: "",
      capacity: 0,
      latitude: 0,
      longitude: 0,
      experience: "",
      description: "",
      businessId: 0,
      facilityIds: [],
      amenityIds: [],
      meniuUrl: "",
    },
  });

  const onSubmit = async (data: LocationFormData) => {
    console.log("Form data:", data);
    console.log("Cover image:", coverImage);
    console.log("User:", user);

    if (!coverImage) {
      console.error("No cover image selected");
      alert("Vă rugăm să selectați o imagine de acoperire");
      return;
    }

    if (!user) {
      console.error("No user found");
      alert("Utilizatorul nu a fost găsit");
      return;
    }

    try {
      const formData = {
        ...data,
        cover_image: coverImage,
        ownerId: user.id,
        facilityIds: data.facilityIds || [],
        amenityIds: data.amenityIds || [],
      };

      console.log("Submitting form data:", formData);
      const result = await createLocationMutation.mutateAsync(formData);
      console.log("Location created successfully:", result);
      if (result?.id && onCreated) onCreated(result.id);
      onSuccess?.();
    } catch (error) {
      console.error("Error creating location:", error);
      // Show error to user
      alert(
        `Eroare la crearea locației: ${
          error instanceof Error ? error.message : "Eroare necunoscută"
        }`
      );
    }
  };

  const handleAddFacility = async () => {
    if (!newFacilityName.trim()) return;
    try {
      const newFacility = await createFacilityMutation.mutateAsync({
        name: newFacilityName,
      });
      // Add the new facility to the selected facilities
      const currentIds = form.watch("facilityIds");
      form.setValue("facilityIds", [...currentIds, newFacility.id]);
      setNewFacilityName("");
      setShowAddFacility(false);
    } catch (error) {
      console.error("Error creating facility:", error);
    }
  };

  const handleAddAmenity = async () => {
    if (
      !newAmenityName.trim() ||
      !newAmenityDescription.trim() ||
      !newAmenityIcon
    )
      return;
    try {
      const newAmenity = await createAmenityMutation.mutateAsync({
        name: newAmenityName,
        description: newAmenityDescription,
        icon: newAmenityIcon,
      });
      // Add the new amenity to the selected amenities
      const currentIds = form.watch("amenityIds");
      form.setValue("amenityIds", [...currentIds, newAmenity.id]);
      setNewAmenityName("");
      setNewAmenityDescription("");
      setNewAmenityIcon(null);
      setShowAddAmenity(false);
    } catch (error) {
      console.error("Error creating amenity:", error);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {/* Type */}
        <div className="space-y-2">
          <Label htmlFor="type">Tip</Label>
          <select
            value={form.watch("type")}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              form.setValue("type", e.target.value as "restaurant" | "bar")
            }
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">Selectează tipul</option>
            <option value="restaurant">Restaurant</option>
            <option value="bar">Bar</option>
          </select>
        </div>

        {/* Business */}
        <div className="space-y-2">
          <Label htmlFor="businessId">Business</Label>
          {businessesLoading ? (
            <div className="flex h-10 w-full items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="ml-2">Se încarcă business-urile...</span>
            </div>
          ) : businessesError ? (
            <div className="flex h-10 w-full items-center justify-center rounded-md border border-red-500 bg-red-50 px-3 py-2 text-sm text-red-600">
              Eroare la încărcarea business-urilor
            </div>
          ) : businesses.length === 0 ? (
            <div className="flex h-10 w-full items-center justify-center rounded-md border border-yellow-500 bg-yellow-50 px-3 py-2 text-sm text-yellow-600">
              Nu ai niciun business. Creează un business mai întâi.
            </div>
          ) : (
            <select
              value={form.watch("businessId")}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                form.setValue("businessId", parseInt(e.target.value))
              }
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Selectează business-ul</option>
              {Array.isArray(businesses) &&
                businesses.map((business) => (
                  <option key={business.id} value={business.id}>
                    {business.name}
                  </option>
                ))}
            </select>
          )}
          {form.formState.errors.businessId && (
            <p className="text-sm text-red-500">
              {form.formState.errors.businessId.message}
            </p>
          )}
        </div>

        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Nume</Label>
          <Input
            id="name"
            {...form.register("name")}
            placeholder="Numele locației"
          />
          {form.formState.errors.name && (
            <p className="text-sm text-red-500">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        {/* Address */}
        <div className="space-y-2">
          <Label htmlFor="address">Adresă</Label>
          <Input
            id="address"
            {...form.register("address")}
            placeholder="Adresa completă"
          />
          {form.formState.errors.address && (
            <p className="text-sm text-red-500">
              {form.formState.errors.address.message}
            </p>
          )}
        </div>

        {/* Contact */}
        <div className="space-y-2">
          <Label htmlFor="contact">Contact</Label>
          <Input
            id="contact"
            {...form.register("contact")}
            placeholder="Număr de telefon"
          />
          {form.formState.errors.contact && (
            <p className="text-sm text-red-500">
              {form.formState.errors.contact.message}
            </p>
          )}
        </div>

        {/* Link meniu */}
        <div className="space-y-2">
          <Label htmlFor="meniuUrl">Link meniu</Label>
          <Input
            id="meniuUrl"
            {...form.register("meniuUrl")}
            placeholder="https://exemplu.ro/meniu"
          />
          {form.formState.errors.meniuUrl && (
            <p className="text-sm text-red-500">
              {String(form.formState.errors.meniuUrl.message)}
            </p>
          )}
        </div>

        {/* Capacity */}
        <div className="space-y-2">
          <Label htmlFor="capacity">Capacitate</Label>
          <Input
            id="capacity"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            {...form.register("capacity", { valueAsNumber: true })}
            placeholder="Numărul de locuri"
          />
          {form.formState.errors.capacity && (
            <p className="text-sm text-red-500">
              {form.formState.errors.capacity.message}
            </p>
          )}
        </div>

        {/* Latitude */}
        <div className="space-y-2">
          <Label htmlFor="latitude">Latitudine</Label>
          <Input
            id="latitude"
            type="number"
            step="any"
            {...form.register("latitude", { valueAsNumber: true })}
            placeholder="44.4268"
          />
          {form.formState.errors.latitude && (
            <p className="text-sm text-red-500">
              {form.formState.errors.latitude.message}
            </p>
          )}
        </div>

        {/* Longitude */}
        <div className="space-y-2">
          <Label htmlFor="longitude">Longitudine</Label>
          <Input
            id="longitude"
            type="number"
            step="any"
            {...form.register("longitude", { valueAsNumber: true })}
            placeholder="26.1025"
          />
          {form.formState.errors.longitude && (
            <p className="text-sm text-red-500">
              {form.formState.errors.longitude.message}
            </p>
          )}
        </div>

        {/* Experience */}
        <div className="space-y-2">
          <Label htmlFor="experience">Experiență</Label>
          <select
            value={form.watch("experience")}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              form.setValue("experience", e.target.value)
            }
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">Selectează experiența</option>
            {experienceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {form.formState.errors.experience && (
            <p className="text-sm text-red-500">
              {form.formState.errors.experience.message}
            </p>
          )}
        </div>

        {/* Cover Image */}
        <div className="space-y-2">
          <Label htmlFor="cover_image">Imagine de acoperire</Label>
          <Input
            id="cover_image"
            type="file"
            accept="image/*"
            onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
          />
          {!coverImage && (
            <p className="text-sm text-red-500">
              Imaginea de acoperire este obligatorie
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Descriere</Label>
        <Textarea
          id="description"
          {...form.register("description")}
          placeholder="Descrie locația..."
          rows={4}
        />
        {form.formState.errors.description && (
          <p className="text-sm text-red-500">
            {form.formState.errors.description.message}
          </p>
        )}
      </div>

      {/* Facilities */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Facilități</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAddFacility(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adaugă facilitate
          </Button>
        </div>

        {showAddFacility && (
          <div className="flex gap-2 p-4 border rounded-lg">
            <Input
              placeholder="Numele facilității"
              value={newFacilityName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setNewFacilityName(e.target.value)
              }
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddFacility}
              disabled={createFacilityMutation.isPending}
            >
              {createFacilityMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Adaugă"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAddFacility(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="grid gap-2 md:grid-cols-3">
          {facilities.map((facility) => (
            <div key={facility.id} className="flex items-center space-x-2">
              <Checkbox
                id={`facility-${facility.id}`}
                checked={form.watch("facilityIds").includes(facility.id)}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const currentIds = form.watch("facilityIds");
                  if (e.target.checked) {
                    form.setValue("facilityIds", [...currentIds, facility.id]);
                  } else {
                    form.setValue(
                      "facilityIds",
                      currentIds.filter((id) => id !== facility.id)
                    );
                  }
                }}
              />
              <Label htmlFor={`facility-${facility.id}`} className="text-sm">
                {facility.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Comodități</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAddAmenity(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adaugă comoditate
          </Button>
        </div>

        {showAddAmenity && (
          <div className="space-y-4 p-4 border rounded-lg">
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Numele comodității"
                value={newAmenityName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setNewAmenityName(e.target.value)
                }
              />
              <Input
                type="file"
                accept="image/*"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setNewAmenityIcon(e.target.files?.[0] || null)
                }
                placeholder="Icon"
              />
            </div>
            <Textarea
              placeholder="Descrierea comodității"
              value={newAmenityDescription}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setNewAmenityDescription(e.target.value)
              }
            />
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleAddAmenity}
                disabled={createAmenityMutation.isPending}
              >
                {createAmenityMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Adaugă"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddAmenity(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        <div className="grid gap-2 md:grid-cols-3">
          {amenities.map((amenity) => (
            <div key={amenity.id} className="flex items-center space-x-2">
              <Checkbox
                id={`amenity-${amenity.id}`}
                checked={form.watch("amenityIds").includes(amenity.id)}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const currentIds = form.watch("amenityIds");
                  if (e.target.checked) {
                    form.setValue("amenityIds", [...currentIds, amenity.id]);
                  } else {
                    form.setValue(
                      "amenityIds",
                      currentIds.filter((id) => id !== amenity.id)
                    );
                  }
                }}
              />
              <Label htmlFor={`amenity-${amenity.id}`} className="text-sm">
                {amenity.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-4 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            console.log("Current form state:", form.getValues());
            console.log("Form errors:", form.formState.errors);
          }}
        >
          Debug Form
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Anulează
        </Button>
        <Button
          type="submit"
          disabled={createLocationMutation.isPending || !coverImage}
        >
          {createLocationMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Se creează...
            </>
          ) : (
            "Creează locația"
          )}
        </Button>
      </div>
    </form>
  );
}
