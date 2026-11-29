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

it('publishes only with the write token and rejects a changed admin description', function () {
    $read = str_repeat('a', 48);
    $write = str_repeat('b', 48);
    config(['lecture_studio.import_token' => $read, 'lecture_studio.publish_token' => $write]);
    $scholar = DB::table('scholars')->where('slug', 'ziaei')->value('id');
    $id = DB::table('lectures')->insertGetId([
        'scholar_id' => $scholar, 'title' => 'Lecture', 'description' => 'Original',
    ]);
    $path = "/api/lecture-studio/scholars/$scholar/lectures/$id/description";
    $payload = ['description' => 'Approved', 'previous_sha256' => hash('sha256', 'Original')];
    $this->withToken($read)->patchJson($path, $payload)->assertUnauthorized();
    $this->withToken($write)->patchJson($path, array_replace($payload, ['previous_sha256' => hash('sha256', 'Old')]))->assertConflict();
    $this->withToken($write)->patchJson($path, $payload)->assertOk()
        ->assertJsonPath('lecture_id', $id)->assertJsonPath('description', 'Approved');
    expect(DB::table('lectures')->where('id', $id)->value('description'))->toBe('Approved');
});

it('stores the panel publish token as a hash and never reuses the import key', function () {
    $read = str_repeat('a', 64);
    $write = str_repeat('b', 64);
    config(['lecture_studio.import_token' => $read]);
    $admin = \App\Models\User::factory()->create(['role' => 'admin', 'active' => true]);
    $this->actingAs($admin, 'admin');
    $url = route('panel.lecture-ai.publish-token');
    $this->post($url, ['publish_token' => $read])->assertSessionHasErrors('publish_token');
    $this->post($url, ['publish_token' => $write])->assertSessionHasNoErrors();
    expect(DB::table('lecture_studio_settings')->where('id', 1)->value('publish_token_hash'))->toBe(hash('sha256', $write));
    $this->get(route('panel.lecture-ai.edit'))->assertOk()->assertDontSee($write);
});
