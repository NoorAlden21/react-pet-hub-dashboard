// المسار: src/pages/dashboard/pet-management/PetListPage.jsx

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

import PetFilters from "../../../components/pets/PetFilters";
import PetTable from "../../../components/pets/PetTable";

import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";

import ConfirmDeleteDialog from "../../../components/ui/confirm-delete-dialog";

// RTK Query hooks
import {
  useGetPetsQuery,
  useDeletePetMutation,
} from "../../../features/pet/petApiSlice";
import { useGetPetTypesQuery } from "../../../features/petType/petTypeApiSlice";

export default function PetListPage() {
  const navigate = useNavigate();

  // ---------- Filters ----------
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    breed: "",
    status: "",
    gender: "",
  });

  // ---------- RTK Query ----------
  const {
    data: petsResponse,
    isLoading: isPetsLoading,
    isError: isPetsError,
  } = useGetPetsQuery();

  const { data: petTypesResponse } = useGetPetTypesQuery();

  const [deletePet, { isLoading: isDeletingPet }] = useDeletePetMutation();

  // pets من API → مابينغ لشكل الواجهة
  const pets = useMemo(() => {
    if (!petsResponse) return [];

    const raw = petsResponse.data ?? petsResponse;

    return raw.map((pet) => ({
      pet_id: pet.id,
      name: pet.name,
      gender: pet.gender,
      date_of_birth: pet.date_of_birth,
      description: pet.description,
      is_adoptable: pet.is_adoptable,
      // مؤقتاً: نخلي is_adopted عكس is_adoptable
      is_adopted: !pet.is_adoptable,

      // breed + type مثل الـ mock القديم
      breed:
        pet.pet_breed && pet.pet_type
          ? {
              breed_id: pet.pet_breed.id,
              name: pet.pet_breed.name,
              type: {
                type_id: pet.pet_type.id,
                name: pet.pet_type.name,
              },
            }
          : pet.pet_breed
          ? {
              breed_id: pet.pet_breed.id,
              name: pet.pet_breed.name,
            }
          : undefined,

      // لسا ما في owner بالـ API
      owner: null,
    }));
  }, [petsResponse]);

  // pet types + breeds داينمك من نفس ريسبونس pet-types
  const { petTypes, breeds } = useMemo(() => {
    if (!petTypesResponse) return { petTypes: [], breeds: [] };

    const raw = petTypesResponse.data ?? petTypesResponse;

    const mappedTypes = raw.map((t) => ({
      type_id: t.id,
      name: t.name,
    }));

    const allBreeds = raw.flatMap((t) =>
      (t.breeds || []).map((b) => ({
        breed_id: b.id,
        name: b.name,
        type_id: t.id,
      }))
    );

    return { petTypes: mappedTypes, breeds: allBreeds };
  }, [petTypesResponse]);

  // ---------- Quick Stats ----------
  const totalPets = pets.length;
  const availablePets = pets.filter((pet) => pet.is_adoptable).length;
  const adoptedPets = pets.filter((pet) => !pet.is_adoptable).length;

  // ---------- Pagination ----------
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      const search = filters.search.toLowerCase();

      const matchesSearch =
        !filters.search ||
        pet.name.toLowerCase().includes(search) ||
        pet.breed?.name.toLowerCase().includes(search) ||
        pet.owner?.full_name?.toLowerCase().includes(search);

      const matchesType =
        !filters.type ||
        pet.breed?.type?.type_id === parseInt(filters.type);

      const matchesBreed =
        !filters.breed ||
        pet.breed?.breed_id === parseInt(filters.breed);

      const matchesStatus =
        !filters.status ||
        (filters.status === "available" && pet.is_adoptable) ||
        (filters.status === "not-available" && !pet.is_adoptable);

      const matchesGender =
        !filters.gender ||
        pet.gender?.toLowerCase() === filters.gender.toLowerCase();

      return (
        matchesSearch &&
        matchesType &&
        matchesBreed &&
        matchesStatus &&
        matchesGender
      );
    });
  }, [filters, pets]);

  const totalPages =
    filteredPets.length === 0
      ? 1
      : Math.ceil(filteredPets.length / PAGE_SIZE);

  const paginatedPets = useMemo(() => {
    const page = Math.min(Math.max(currentPage, 1), totalPages);
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return filteredPets.slice(start, end);
  }, [filteredPets, currentPage, totalPages]);

  // ---------- Delete Dialog State ----------
  const [petToDelete, setPetToDelete] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const openDeleteDialog = (pet) => {
    setPetToDelete(pet);
    setIsDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    if (isDeletingPet) return;
    setIsDeleteDialogOpen(false);
    setPetToDelete(null);
  };

  const confirmDeletePet = async () => {
    if (!petToDelete) return;

    try {
      await deletePet(petToDelete.pet_id).unwrap();
    } catch (error) {
      console.error("Failed to delete pet:", error);
      alert(
        error?.data?.message || "Failed to delete pet. Please try again."
      );
    } finally {
      setIsDeleteDialogOpen(false);
      setPetToDelete(null);
    }
  };

  // ---------- Other Handlers ----------
  const handleViewPet = (pet) => {
    console.log("View pet:", pet);
    // navigate(`/dashboard/pet-management/${pet.pet_id}`)
  };

  const handleEditPet = (pet) => {
    navigate(`/dashboard/pet-management/edit/${pet.pet_id}`);
  };

  const handleDeletePet = (pet) => {
    openDeleteDialog(pet);
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      type: "",
      breed: "",
      status: "",
      gender: "",
    });
    setCurrentPage(1);
  };

  const handleFilterChange = (updaterOrValue) => {
    setFilters((prev) =>
      typeof updaterOrValue === "function"
        ? updaterOrValue(prev)
        : updaterOrValue
    );
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    const clamped = Math.min(Math.max(page, 1), totalPages);
    setCurrentPage(clamped);
  };

  // ---------- حالات التحميل / الخطأ ----------
  if (isPetsLoading) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Loading pets...</p>
      </div>
    );
  }

  if (isPetsError) {
    return (
      <div className="p-6">
        <p className="text-red-500">Failed to load pets.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Pet Management
          </h1>
          <p className="text-gray-600 text-lg">
            Manage all pets in the system
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => navigate("/dashboard/pet-management/add")}
            className="flex items-center gap-2"
          >
            <Plus size={18} />
            Add New Pet
          </Button>
        </div>
      </div>

      {/* 🔹 Quick Stats */}
      <div className="flex justify-center">
        <Card className="w-full max-w-md shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-center">
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-stretch justify-between divide-x divide-gray-200">
              <div className="flex-1 text-center py-2">
                <div className="text-2xl font-semibold text-gray-900">
                  {totalPets}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Total Pets
                </div>
              </div>
              <div className="flex-1 text-center py-2">
                <div className="text-2xl font-semibold text-indigo-600">
                  {availablePets}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Available
                </div>
              </div>
              <div className="flex-1 text-center py-2">
                <div className="text-2xl font-semibold text-gray-900">
                  {adoptedPets}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Not Available
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <PetFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={resetFilters}
        petTypes={petTypes}
        breeds={breeds}
      />

      {/* Table + Pagination */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle>All Pets</CardTitle>
            <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded">
              {filteredPets.length} pets
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <PetTable
            pets={paginatedPets}
            onView={handleViewPet}
            onEdit={handleEditPet}
            onDelete={handleDeletePet}
          />

          {/* 🔹 Pagination */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-3 mt-4">
            <div className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
                className="flex items-center gap-1"
              >
                &lt; Previous
              </Button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNumber = idx + 1;
                const isActive = pageNumber === currentPage;
                return (
                  <Button
                    key={pageNumber}
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => goToPage(pageNumber)}
                    className={
                      "w-9 h-9 px-0 text-sm " +
                      (isActive
                        ? "bg-indigo-600 text-white hover:bg-indigo-700"
                        : "bg-white text-gray-700 hover:bg-gray-50")
                    }
                  >
                    {pageNumber}
                  </Button>
                );
              })}

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => goToPage(currentPage + 1)}
                className="flex items-center gap-1"
              >
                Next &gt;
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 🧨 Delete Confirm Dialog */}
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          if (!open && !isDeletingPet) {
            closeDeleteDialog();
          } else {
            setIsDeleteDialogOpen(open);
          }
        }}
        entityLabel="pet"
        name={petToDelete?.name}
        isLoading={isDeletingPet}
        onConfirm={confirmDeletePet}
      />
    </div>
  );
}
