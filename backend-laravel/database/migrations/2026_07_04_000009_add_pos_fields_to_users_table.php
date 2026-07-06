<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Agrega columnas de rol, sucursal, PIN y estado al sistema POS.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Role: admin = Administrador, cajero = Cajero, supervisor = Supervisor
            $table->enum('role', ['admin', 'cajero', 'supervisor'])->default('cajero')->after('name');
            // Sucursal a la que pertenece el usuario
            $table->string('sucursal')->default('BODEGA PRINCIPAL')->after('role');
            // PIN numérico de 4-6 dígitos para acceso rápido en caja (hasheado)
            $table->string('pin')->nullable()->after('sucursal');
            // Estado activo/inactivo para desactivar usuarios sin borrarlos
            $table->boolean('activo')->default(true)->after('pin');
            // Ultimo acceso al sistema
            $table->timestamp('ultimo_acceso')->nullable()->after('activo');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'sucursal', 'pin', 'activo', 'ultimo_acceso']);
        });
    }
};
