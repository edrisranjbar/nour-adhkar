<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

it('requires an import token and returns only the requested scholar lectures including drafts', function () {
    $token = str_repeat('a', 48);
    config(['lecture_studio.import_token' => $token]);
    $scholar = DB::table('scholars')->where('slug', 'ziaei')->value('id');
    $id = DB::table('lectures')->insertGetId([
        'scholar_id' => $scholar,
        'title' => 'Draft lecture',
        'description' => 'Existing description',
        'audio_url' => 'https://audio.example/lecture.mp3',
        'published' => false,
    ]);
    $path = "/api/lecture-studio/scholars/$scholar/lectures";
    $this->getJson($path)->assertUnauthorized();
    $this->withToken($token)->getJson($path)
        ->assertOk()->assertJsonPath('scholar.id', $scholar)
        ->assertJsonFragment(['id' => $id, 'title' => 'Draft lecture', 'published' => false,
            'description' => 'Existing description', 'audio_url' => 'https://audio.example/lecture.mp3']);
});
