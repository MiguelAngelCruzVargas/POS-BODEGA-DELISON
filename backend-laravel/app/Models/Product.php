<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'code',
        'name',
        'price_piece',
        'price_box',
        'box_quantity',
        'stock_piece',
        'stock_box',
        'category',
        'image',
    ];

    protected $casts = [
        'price_piece' => 'decimal:2',
        'price_box' => 'decimal:2',
        'box_quantity' => 'integer',
        'stock_piece' => 'integer',
        'stock_box' => 'integer',
    ];

    public function pendingTicketItems(): HasMany
    {
        return $this->hasMany(PendingTicketItem::class);
    }
}
