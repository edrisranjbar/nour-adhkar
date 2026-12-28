<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        $target = Carbon::parse('2027-02-08 00:00', 'Asia/Tehran');
        if ($target->isPast() || DB::table('event_countdowns')->exists()) {
            return;
        }

        DB::table('event_countdowns')->insert([
            'enabled' => true,
            'label' => 'تا رمضان',
            'greeting' => 'رمضان مبارک',
            'start' => Carbon::parse('2026-12-01 00:00', 'Asia/Tehran')->getTimestampMs(),
            'target' => $target->getTimestampMs(),
            'duration' => 10000,
            'grace' => 86400000,
        ]);
    }

    public function down(): void
    {
        // Preserve the administrator's editable schedule on rollback.
    }
};
