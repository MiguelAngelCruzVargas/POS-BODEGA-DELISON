<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Product::all());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:products,code',
            'name' => 'required|string',
            'price_piece' => 'required|numeric|min:0',
            'price_box' => 'required|numeric|min:0',
            'box_quantity' => 'required|integer|min:1',
            'stock_piece' => 'required|integer|min:0',
            'stock_box' => 'required|integer|min:0',
            'category' => 'required|string',
            'image' => 'nullable|string',
        ]);

        $product = Product::create($validated);
        return response()->json($product, 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json($product);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'sometimes|required|string|unique:products,code,' . $product->id,
            'name' => 'sometimes|required|string',
            'price_piece' => 'sometimes|required|numeric|min:0',
            'price_box' => 'sometimes|required|numeric|min:0',
            'box_quantity' => 'sometimes|required|integer|min:1',
            'stock_piece' => 'sometimes|required|integer|min:0',
            'stock_box' => 'sometimes|required|integer|min:0',
            'category' => 'sometimes|required|string',
            'image' => 'nullable|string',
        ]);

        $product->update($validated);
        return response()->json($product);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();
        return response()->json(['message' => 'Product deleted successfully']);
    }
}
