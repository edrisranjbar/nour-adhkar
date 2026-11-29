<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('lecture_studio_settings', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
            $table->string('publish_token_hash', 64);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lecture_studio_settings');
    }
};
