<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PendingTicketItem extends Model
{
    protected $fillable = [
        'pending_ticket_id',
        'product_id',
        'quantity_piece',
        'quantity_box',
        'selected_mode',
        'discount_amount',
    ];

    protected $casts = [
        'quantity_piece' => 'integer',
        'quantity_box' => 'integer',
        'discount_amount' => 'decimal:2',
    ];

    public function pendingTicket(): BelongsTo
    {
        return $this->belongsTo(PendingTicket::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
