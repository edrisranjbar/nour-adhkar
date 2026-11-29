<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LectureStudioImportController
{
    public function publish(Request $request, int $scholarId, int $lectureId)
    {
        $hash = DB::table('lecture_studio_settings')->where('id', 1)->value('publish_token_hash');
        $fallback = config('lecture_studio.publish_token');
        if (!$hash && is_string($fallback) && strlen($fallback) >= 32) $hash = hash('sha256', $fallback);
        $presented = $request->bearerToken() ?? '';
        $import = config('lecture_studio.import_token');
        abort_unless(is_string($hash) && hash_equals($hash, hash('sha256', $presented))
            && (!is_string($import) || !hash_equals($import, $presented)), 401);
        $input = $request->validate([
            'description' => ['required', 'string', 'max:10000'],
            'previous_sha256' => ['required', 'regex:/^[a-f0-9]{64}$/D'],
        ]);
        return DB::transaction(function () use ($scholarId, $lectureId, $input) {
            $scope = DB::table('lectures')->where('scholar_id', $scholarId)->where('id', $lectureId);
            $lecture = (clone $scope)->lockForUpdate()->first();
            abort_unless($lecture, 404);
            if ((string) $lecture->description !== $input['description']) {
                abort_unless(hash_equals(hash('sha256', (string) $lecture->description), $input['previous_sha256']), 409);
                $scope->update(['description' => $input['description'], 'updated_at' => now()]);
            }
            return response()->json(['lecture_id' => $lectureId, 'description' => $scope->value('description')]);
        });
    }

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
