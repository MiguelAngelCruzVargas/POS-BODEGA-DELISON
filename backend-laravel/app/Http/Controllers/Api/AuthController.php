<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Valida credenciales del cajero contra la tabla users en Azure SQL.
     * Nunca devuelve la contraseña ni el hash.
     */
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string|max:100',
            'password' => 'required|string|max:100',
        ]);

        $user = DB::table('users')
            ->where(function ($q) use ($request) {
                $q->where('username', $request->username)
                  ->orWhere('name', $request->username)
                  ->orWhere('email', $request->username);
            })
            ->where('activo', true)
            ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Credenciales incorrectas.',
            ], 401);
        }

        // Update last access timestamp
        DB::table('users')->where('id', $user->id)->update([
            'ultimo_acceso' => now(),
        ]);

        return response()->json([
            'success'  => true,
            'user'     => [
                'id'       => $user->id,
                'name'     => $user->name,
                'role'     => $user->role,
                'sucursal' => $user->sucursal,
            ],
        ]);
    }
}
