// src/pages/dashboard/store-management/AddProductPage.jsx
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, PackagePlus } from "lucide-react";

import { useProducts } from "../../../features/product/hooks/useProducts";
import ProductForm from "../../../features/product/components/ProductForm";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../../components/ui/card";

const AddProductPage = () => {
  const navigate = useNavigate();
  const { addProduct, products } = useProducts();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const handleCreateProduct = (dataFromForm) => {
    try {
      setIsSubmitting(true);
      addProduct(dataFromForm);
      navigate("/dashboard/store-management");
    } catch (error) {
      console.error("Failed to add product:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Back button */}
      <div>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 rounded-full border-slate-200 bg-white shadow-sm hover:bg-slate-50"
          onClick={() => navigate("/dashboard/store-management")}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to products
        </Button>
      </div>

      {/* Page title card */}
      <Card className="shadow-sm border border-slate-100 bg-white/80">
        <CardHeader className="flex flex-col items-center gap-3 py-6">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-indigo-500/5 to-indigo-500/25 flex items-center justify-center border border-indigo-100 shadow-sm">
              <PackagePlus className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
          </div>

          <div className="space-y-1 text-center">
            <CardTitle className="text-2xl font-semibold text-slate-900">
              Add new product
            </CardTitle>
            <p className="text-sm text-slate-500">
              Create a new product in the store. Images are stored locally
              until the API is ready.
            </p>
          </div>
        </CardHeader>
      </Card>

      {/* Form card */}
      <Card className="shadow-sm border border-slate-100 bg-white">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-xs">
              <PackagePlus className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Product information
              </CardTitle>
              <p className="text-sm text-slate-500">
                Fill in the product details and upload up to 5 images.
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <ProductForm
            key="create-product"
            mode="create"
            initialData={{}}
            onSubmit={handleCreateProduct}
            isSubmitting={isSubmitting}
            categories={categories}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default AddProductPage;
