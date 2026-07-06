<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CashSession;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class CashSessionController extends Controller
{
    /**
     * Obtiene la sesión de caja activa de un usuario.
     */
    public function active(Request $request): JsonResponse
    {
        $userId = $request->query('user_id');
        if (!$userId) {
            return response()->json(['message' => 'El ID del usuario es requerido.'], 400);
        }

        $session = CashSession::where('user_id', $userId)
            ->where('status', 'open')
            ->first();

        return response()->json($session);
    }

    /**
     * Abre un nuevo turno/sesión de caja.
     */
    public function open(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id'      => 'required|integer|exists:users,id',
            'cashier_name' => 'required|string',
            'opening_cash' => 'required|numeric|min:0',
        ]);

        // Verificar si ya existe una caja abierta para este usuario
        $existing = CashSession::where('user_id', $validated['user_id'])
            ->where('status', 'open')
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Ya existe un turno de caja abierto para este usuario.',
                'session' => $existing
            ], 422);
        }

        $session = CashSession::create([
            'user_id'      => $validated['user_id'],
            'cashier_name' => $validated['cashier_name'],
            'opening_cash' => $validated['opening_cash'],
            'status'       => 'open',
            'opening_time' => now(),
        ]);

        return response()->json([
            'success' => true,
            'session' => $session
        ], 201);
    }

    /**
     * Cierra el turno/sesión de caja activa.
     */
    public function close(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'cash_session_id' => 'required|integer|exists:cash_sessions,id',
            'actual_cash'     => 'required|numeric|min:0',
            'notes'           => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated) {
            $session = CashSession::findOrFail($validated['cash_session_id']);

            if ($session->status === 'closed') {
                return response()->json([
                    'success' => false,
                    'message' => 'Este turno de caja ya ha sido cerrado previamente.'
                ], 422);
            }

            // Calcular ventas acumuladas en EFECTIVO en esta sesión
            $cashSalesSum = Sale::where('cash_session_id', $session->id)
                ->where('payment_method', 'efectivo')
                ->sum('total');

            // Efectivo esperado = Fondo Inicial + Ventas en Efectivo
            $expectedCash = $session->opening_cash + $cashSalesSum;
            $actualCash = $validated['actual_cash'];
            $difference = $actualCash - $expectedCash;

            $session->update([
                'expected_cash' => $expectedCash,
                'actual_cash'   => $actualCash,
                'difference'    => $difference,
                'notes'         => $validated['notes'],
                'status'        => 'closed',
                'closing_time'  => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Turno de caja cerrado exitosamente.',
                'session' => $session
            ]);
        });
    }
}
