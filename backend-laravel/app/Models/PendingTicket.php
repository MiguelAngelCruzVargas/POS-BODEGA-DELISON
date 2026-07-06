<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PendingTicket extends Model
{
    protected $fillable = [
        'client_name',
        'notes',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(PendingTicketItem::class);
    }
}
