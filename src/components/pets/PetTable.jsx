// src/components/pets/PetTable.jsx
import React from "react";
import { Edit3, Trash2, Eye } from "lucide-react";
import { defaultPetImages } from "../../lib/mockData";

const PetTable = ({
  pets,
  onView,
  onEdit,
  onDelete,
  showActions = true,
}) => {
  const getDefaultImage = (typeName) => {
    if (!typeName) return defaultPetImages.cat;
    const key = typeName.toLowerCase();
    return defaultPetImages[key] || defaultPetImages.cat;
  };

  const getPetImage = (pet) => {
    return pet.images && pet.images.length > 0
      ? pet.images[0]
      : getDefaultImage(pet.breed?.type?.name);
  };

  const calculateAge = (dateOfBirth) => {
    return new Date().getFullYear() - new Date(dateOfBirth).getFullYear();
  };

  return (
    <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200">
              Pet
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200">
              Type &amp; Breed
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200">
              Owner
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200">
              Status
            </th>
            {showActions && (
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {pets.map((pet) => (
            <tr
              key={pet.pet_id}
              className="hover:bg-gray-50 transition-colors"
            >
              {/* Pet Info */}
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="h-10 w-10 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={getPetImage(pet)}
                      alt={pet.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-semibold text-gray-900">
                      {pet.name}
                    </div>
                    <div className="text-sm text-gray-500 capitalize">
                      {pet.gender.toLowerCase()} •{" "}
                      {calculateAge(pet.date_of_birth)} years
                    </div>
                  </div>
                </div>
              </td>

              {/* Type & Breed */}
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {pet.breed?.type?.name}
                </div>
                <div className="text-sm text-gray-500">
                  {pet.breed?.name}
                </div>
              </td>

              {/* Owner */}
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {pet.owner?.full_name || "Center"}
                </div>
              </td>

              {/* Status */}
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                    pet.is_adoptable
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {pet.is_adoptable ? "Available" : "Not Available"}
                </span>
              </td>

              {/* Actions */}
              {showActions && (
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onView(pet)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="View Details"
                    >
                      <Eye size={20} />
                    </button>
                    <button
                      onClick={() => onEdit(pet)}
                      className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
                      title="Edit Pet"
                    >
                      <Edit3 size={20} />
                    </button>
                    <button
                      onClick={() => onDelete(pet)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Delete Pet"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {pets.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No pets found
        </div>
      )}
    </div>
  );
};

export default PetTable;
