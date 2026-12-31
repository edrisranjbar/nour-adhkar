<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('keeps English articles separate from the default app feed', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]), 'admin');
    $this->post('/admin/articles', [
        'title' => 'Reading guide', 'content' => 'Open the morning collection.',
        'published' => '1', 'locale' => 'en',
    ])->assertSessionHasNoErrors()->assertRedirect(route('panel.articles.index'));

    $this->getJson('/api/app-articles?locale=en')->assertOk()
        ->assertJsonCount(1, 'data')->assertJsonPath('data.0.title', 'Reading guide');
    $this->getJson('/api/app-articles')->assertOk()->assertJsonCount(0, 'data');
});
