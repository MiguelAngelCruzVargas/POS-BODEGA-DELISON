<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UsersSeeder extends Seeder
{
    /**
     * Crea los usuarios iniciales del sistema POS Bodega Delison.
     */
    public function run(): void
    {
        $users = [
            [
                'name'          => 'Miguel Angel Cruz Vargas',
                'username'      => 'miguel.angel',
                'email'         => 'miguelangel@delicias.com.mx',
                'role'          => 'admin',
                'sucursal'      => 'BODEGA PRINCIPAL',
                'password'      => Hash::make('CodeCraft_2026!'),   // Contraseña completa
                'pin'           => Hash::make('5678'),              // PIN rápido de caja
                'activo'        => true,
                'created_at'    => now(),
                'updated_at'    => now(),
            ],
            [
                'name'          => 'Anasol',
                'username'      => 'anasol',
                'email'         => 'anasol@delicias.com.mx',
                'role'          => 'admin',
                'sucursal'      => 'BODEGA PRINCIPAL',
                'password'      => Hash::make('Anasol_2026!'),
                'pin'           => Hash::make('1234'),
                'activo'        => true,
                'created_at'    => now(),
                'updated_at'    => now(),
            ],
            [
                'name'          => 'Cajero General',
                'username'      => 'cajero.general',
                'email'         => 'cajero@delicias.com.mx',
                'role'          => 'cajero',
                'sucursal'      => 'BODEGA PRINCIPAL',
                'password'      => Hash::make('Cajero_2026!'),
                'pin'           => Hash::make('0000'),
                'activo'        => true,
                'created_at'    => now(),
                'updated_at'    => now(),
            ],
        ];

        foreach ($users as $user) {
            // Evita duplicados si ya existe el email
            DB::table('users')->updateOrInsert(
                ['email' => $user['email']],
                $user
            );
        }

        $this->command->info('✅ Usuarios del POS creados correctamente:');
        $this->command->table(
            ['Nombre', 'Usuario', 'Email', 'Rol'],
            [
                ['Miguel Angel Cruz Vargas', 'miguel.angel', 'miguelangel@delicias.com.mx', 'admin'],
                ['Anasol', 'anasol', 'anasol@delicias.com.mx', 'admin'],
                ['Cajero General', 'cajero.general', 'cajero@delicias.com.mx', 'cajero'],
            ]
        );
    }
}
