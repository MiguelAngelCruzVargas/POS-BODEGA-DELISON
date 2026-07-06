<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Sale::with('items')->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'cash_session_id' => 'nullable|integer|exists:cash_sessions,id',
            'invoice_number' => 'nullable|string',
            'subtotal' => 'required|numeric|min:0',
            'discount_total' => 'required|numeric|min:0',
            'total' => 'required|numeric|min:0',
            'payment_method' => 'required|string|in:efectivo,tarjeta,transferencia',
            'received_amount' => 'required|numeric|min:0',
            'change_amount' => 'required|numeric|min:0',
            'client_name' => 'required|string',
            'cashier_name' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.productName' => 'required|string',
            'items.*.code' => 'required|string',
            'items.*.quantityPiece' => 'required|integer|min:0',
            'items.*.quantityBox' => 'required|integer|min:0',
            'items.*.pricePieceAtSale' => 'required|numeric|min:0',
            'items.*.priceBoxAtSale' => 'required|numeric|min:0',
            'items.*.subtotal' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated) {
            // Generate sequential invoice number if not provided
            $invoiceNumber = $validated['invoice_number'];
            if (empty($invoiceNumber)) {
                $count = Sale::count();
                $invoiceNumber = 'BD-' . (1000 + $count + 1);
            }

            // Create primary sale record
            $sale = Sale::create([
                'cash_session_id' => $validated['cash_session_id'] ?? null,
                'invoice_number' => $invoiceNumber,
                'subtotal' => $validated['subtotal'],
                'discount_total' => $validated['discount_total'],
                'total' => $validated['total'],
                'payment_method' => $validated['payment_method'],
                'received_amount' => $validated['received_amount'],
                'change_amount' => $validated['change_amount'],
                'client_name' => $validated['client_name'],
                'cashier_name' => $validated['cashier_name'] ?? null,
            ]);

            // Save items and deduct stock
            foreach ($validated['items'] as $item) {
                // Insert sale item
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_name' => $item['productName'],
                    'code' => $item['code'],
                    'quantity_piece' => $item['quantityPiece'],
                    'quantity_box' => $item['quantityBox'],
                    'price_piece_at_sale' => $item['pricePieceAtSale'],
                    'price_box_at_sale' => $item['priceBoxAtSale'],
                    'subtotal' => $item['subtotal'],
                ]);

                // Find corresponding product by code and deduct stock
                $product = Product::where('code', $item['code'])->first();
                if ($product) {
                    $soldPieces = $item['quantityPiece'] + ($item['quantityBox'] * $product->box_quantity);
                    $newStock = max(0, $product->stock_piece - $soldPieces);
                    
                    $product->update([
                        'stock_piece' => $newStock,
                        'stock_box' => floor($newStock / $product->box_quantity),
                    ]);
                }
            }

            return response()->json($sale->load('items'), 201);
        });
    }

    public function show(Sale $sale): JsonResponse
    {
        return response()->json($sale->load('items'));
    }

    public function destroy(Sale $sale): JsonResponse
    {
        // Add option to rollback stock when deleting a sale, if needed. For now: just delete.
        $sale->delete();
        return response()->json(['message' => 'Sale record deleted successfully']);
    }
}
