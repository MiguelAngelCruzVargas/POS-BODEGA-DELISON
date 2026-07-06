<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SaleItem extends Model
{
    protected $fillable = [
        'sale_id',
        'product_name',
        'code',
        'quantity_piece',
        'quantity_box',
        'price_piece_at_sale',
        'price_box_at_sale',
        'subtotal',
    ];

    protected $casts = [
        'quantity_piece' => 'integer',
        'quantity_box' => 'integer',
        'price_piece_at_sale' => 'decimal:2',
        'price_box_at_sale' => 'decimal:2',
        'subtotal' => 'decimal:2',
    ];

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }
}
