<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    protected $fillable = [
        'name',
        'rfc',
        'phone',
        'debt',
    ];

    protected $casts = [
        'debt' => 'decimal:2',
    ];
}
