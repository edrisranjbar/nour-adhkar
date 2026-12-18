<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('event_countdowns', function (Blueprint $table) {
            $table->id();
            $table->boolean('enabled')->default(false);
            $table->string('label');
            $table->string('greeting');
            $table->unsignedBigInteger('start');
            $table->unsignedBigInteger('target');
            $table->string('light')->nullable();
            $table->string('dark')->nullable();
            $table->unsignedInteger('duration');
            $table->unsignedBigInteger('grace');
        });
    }

    public function down(): void {
        Schema::dropIfExists('event_countdowns');
    }
};
