<?php
namespace App\Http\Controllers\Panel;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class EventCountdownController
{
    public function index()
    {
        return view('panel.countdown', ['events' => DB::table('event_countdowns')->orderByDesc('target')->get()]);
    }

    public function save(Request $request)
    {
        $data = $request->validate([
            'id' => 'nullable|integer|exists:event_countdowns,id',
            'enabled' => 'sometimes|boolean',
            'label' => 'required|string|max:45',
            'greeting' => 'required|string|max:80',
            'start' => 'required|date_format:Y-m-d\TH:i|after:2000-01-01',
            'target' => 'required|date_format:Y-m-d\TH:i|after:start',
            'duration' => 'required|integer|min:2|max:60',
            'grace' => 'required|integer|min:1|max:168',
            'light' => 'nullable|image|mimes:jpeg,png,webp|max:2048|dimensions:max_width=4096,max_height=2048',
            'dark' => 'nullable|image|mimes:jpeg,png,webp|max:2048|dimensions:max_width=4096,max_height=2048',
        ]);
        $id = $data['id'] ?? null;
        unset($data['id']);
        $data['enabled'] = $request->boolean('enabled');
        foreach (['start','target'] as $name) {
            $data[$name] = Carbon::parse($data[$name], 'Asia/Tehran')->getTimestampMs();
        }
        $data['duration'] *= 1000;
        $data['grace'] *= 3600000;
        foreach (['light','dark'] as $name) {
            unset($data[$name]);
            if ($request->hasFile($name)) {
                $data[$name] = $request->file($name)->store('events', 'public');
                abort_unless($data[$name], 500);
            } elseif ($request->boolean('remove_'.$name)) {
                $data[$name] = null;
            }
        }
        $table = DB::table('event_countdowns');
        if ($id) {
            $table->where('id', $id)->update($data);
        } else {
            $table->insert($data);
        }
        return back()->with('success', 'تنظیمات شمارش معکوس ذخیره شد.');
    }

    public function feed()
    {
        $now = now()->getTimestampMs();
        $events = DB::table('event_countdowns')->where('enabled', true)
            ->where('target', '>', $now - 168 * 3600000)
            ->orderBy('target')->orderBy('id')->get()
            ->filter(fn ($row) => $row->target + $row->grace > $now)
            ->values()->map(function ($row) {
                foreach (['light', 'dark'] as $key) {
                    if ($row->$key) $row->$key = secure_asset('storage/'.$row->$key);
                }
                return $row;
            });
        return response()->json(compact('now','events'))->header('Cache-Control', 'no-store');
    }
}
