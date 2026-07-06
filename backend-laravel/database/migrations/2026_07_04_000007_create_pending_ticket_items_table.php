<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pending_ticket_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pending_ticket_id')->constrained('pending_tickets')->onDelete('cascade');
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->integer('quantity_piece')->default(0);
            $table->integer('quantity_box')->default(0);
            $table->string('selected_mode'); // pieza, caja
            $table->decimal('discount_amount', 10, 2)->default(0.00);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pending_ticket_items');
    }
};
