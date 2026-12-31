<?php
namespace App\Http\Controllers\Panel;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class EventCountdownController
{
    private const LANGUAGES = [
        'prs' => 'دری', 'ar' => 'العربية', 'ckb' => 'کوردی', 'ur' => 'اردو', 'en' => 'English',
    ];

    private const RAMADAN = [
        'prs' => ['label' => '{time} تا آغاز رمضان', 'greeting' => 'رمضان مبارک'],
        'ar' => ['label' => 'بقي على رمضان {time}', 'greeting' => 'رمضان مبارك'],
        'ckb' => ['label' => '{time} بۆ هاتنی ڕەمەزان', 'greeting' => 'ڕەمەزانتان پیرۆز بێت'],
        'ur' => ['label' => 'رمضان کے آغاز تک {time}', 'greeting' => 'رمضان مبارک'],
        'en' => ['label' => '{time} until Ramadan', 'greeting' => 'Ramadan Mubarak!'],
    ];

    private function messages(object $event): array
    {
        $saved = json_decode($event->translations ?? '[]', true) ?: [];
        // Old schedules predate translated fields. Keep the original Persian values intact.
        if (in_array($event->label, ['تا شروع رمضان', 'تا رمضان'], true)) {
            $saved += self::RAMADAN;
        }
        return $saved;
    }

    public function index()
    {
        $events = DB::table('event_countdowns')->orderByDesc('target')->get();
        foreach ($events as $event) {
            $event->translations = $this->messages($event);
        }
        return view('panel.countdown', [
            'events' => $events, 'languages' => self::LANGUAGES, 'ramadan' => self::RAMADAN,
        ]);
    }

    public function save(Request $request)
    {
        $rules = [
            'translations' => 'sometimes|array:'.implode(',', array_keys(self::LANGUAGES)),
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
        ];
        foreach (self::LANGUAGES as $code => $name) {
            $field = "translations.$code";
            $required = $request->has('translations') && in_array($request->input('label'), ['تا شروع رمضان', 'تا رمضان'], true);
            $rules[$field] = ['sometimes', 'array:label,greeting'];
            $rules["$field.label"] = [
                $required ? 'required' : "required_with:$field.greeting", 'nullable', 'string', 'max:80',
                'regex:/^[^{}]*\{time\}[^{}]*$/u',
            ];
            $rules["$field.greeting"] = [
                $required ? 'required' : "required_with:$field.label", 'nullable', 'string', 'max:100',
            ];
        }
        $data = $request->validate($rules, [
            'translations.*.label.regex' => 'در متن شمارش معکوس دقیقاً یک بار {time} را قرار دهید.',
        ]);
        if (isset($data['translations'])) {
            $messages = array_filter($data['translations'], fn ($pair) => filled($pair['label'] ?? null));
            $data['translations'] = json_encode($messages, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        }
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
                $row->translations = (object) $this->messages($row);
                return $row;
            });
        return response()->json(compact('now','events'))->header('Cache-Control', 'no-store');
    }
}
