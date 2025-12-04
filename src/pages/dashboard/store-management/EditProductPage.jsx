// src/pages/dashboard/store-management/EditProductPage.jsx
import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Package } from "lucide-react";

import { useProducts } from "../../../features/product/hooks/useProducts";
import ProductForm from "../../../features/product/components/ProductForm";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../../components/ui/card";

const EditProductPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const productId = Number(id);

  const { products, updateProduct } = useProducts();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const product = useMemo(
    () => products.find((p) => p.id === productId) || null,
    [products, productId]
  );

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  if (!product) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <Card>
          <CardContent className="py-8 text-center space-y-3">
            <p className="text-lg font-semibold text-slate-900">
              Product not found
            </p>
            <p className="text-sm text-slate-500">
              The product you are looking for does not exist or has been
              removed.
            </p>
            <Button
              className="mt-2"
              variant="outline"
              onClick={() => navigate("/dashboard/store-management")}
            >
              Back to products
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleUpdateProduct = (dataFromForm) => {
    try {
      setIsSubmitting(true);
      updateProduct(productId, dataFromForm);
      navigate("/dashboard/store-management");
    } catch (error) {
      console.error("Failed to update product:", error);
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

      {/* Title card */}
      <Card className="shadow-sm border border-slate-100 bg-white/80">
        <CardHeader className="flex flex-col items-center gap-3 py-6">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-indigo-500/5 to-indigo-500/25 flex items-center justify-center border border-indigo-100 shadow-sm">
              <Package className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-amber-500 border-2 border-white" />
          </div>

          <div className="space-y-1 text-center">
            <CardTitle className="text-2xl font-semibold text-slate-900">
              Edit product
            </CardTitle>
            <p className="text-sm text-slate-500">
              Update the product information and images.
            </p>
          </div>
        </CardHeader>
      </Card>

      {/* Form card */}
      <Card className="shadow-sm border border-slate-100 bg-white">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-xs">
              <Package className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-slate-900">
                Product information
              </CardTitle>
              <p className="text-sm text-slate-500">
                Edit the details and manage product photos.
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <ProductForm
            key={productId}
            mode="edit"
            initialData={product}
            onSubmit={handleUpdateProduct}
            isSubmitting={isSubmitting}
            categories={categories}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default EditProductPage;
