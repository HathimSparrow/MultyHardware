<?php

// database/migrations/2025_07_30_050722_make_product_id_nullable_in_orders_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        // Adjust to your exact column type if different
        DB::statement('ALTER TABLE `orders` MODIFY `product_id` BIGINT UNSIGNED NULL');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE `orders` MODIFY `product_id` BIGINT UNSIGNED NOT NULL');
    }
};
