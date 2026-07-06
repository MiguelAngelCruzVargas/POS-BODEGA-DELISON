<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PendingTicket;
use App\Models\PendingTicketItem;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PendingTicketController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(PendingTicket::with('items.product')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'clientName' => 'required|string',
            'notes' => 'nullable|string',
            'cart' => 'required|array|min:1',
            'cart.*.product.id' => 'required|integer|exists:products,id',
            'cart.*.quantityPiece' => 'required|integer|min:0',
            'cart.*.quantityBox' => 'required|integer|min:0',
            'cart.*.selectedMode' => 'required|string|in:pieza,caja',
            'cart.*.discountAmount' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated) {
            $ticket = PendingTicket::create([
                'client_name' => $validated['clientName'],
                'notes' => $validated['notes'] ?? '',
            ]);

            foreach ($validated['cart'] as $item) {
                PendingTicketItem::create([
                    'pending_ticket_id' => $ticket->id,
                    'product_id' => $item['product']['id'],
                    'quantity_piece' => $item['quantityPiece'],
                    'quantity_box' => $item['quantityBox'],
                    'selected_mode' => $item['selectedMode'],
                    'discount_amount' => $item['discountAmount'],
                ]);
            }

            return response()->json($ticket->load('items.product'), 201);
        });
    }

    public function destroy(PendingTicket $pendingTicket): JsonResponse
    {
        $pendingTicket->delete();
        return response()->json(['message' => 'Pending ticket deleted successfully']);
    }
}
