<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LectureStudioImportController
{
    public function __invoke(Request $request, int $scholarId)
    {
        $token = config('lecture_studio.import_token');
        abort_unless(is_string($token) && strlen($token) >= 32 && hash_equals($token, $request->bearerToken() ?? ''), 401);

        $scholar = DB::table('scholars')->select('id', 'name')->where('id', $scholarId)->first();
        abort_unless($scholar, 404);
        $lectures = DB::table('lectures')->where('scholar_id', $scholarId)->orderBy('sort_order')->orderBy('id')
            ->get(['id', 'title', 'description', 'audio_path', 'audio_url', 'published'])
            ->map(fn ($lecture) => [
                'id' => $lecture->id,
                'title' => $lecture->title,
                'description' => (string) $lecture->description,
                'audio_url' => ScholarController::audioUrl($lecture),
                'published' => (bool) $lecture->published,
            ]);

        return response()->json(['scholar' => $scholar, 'lectures' => $lectures])
            ->header('Cache-Control', 'no-store');
    }
}
