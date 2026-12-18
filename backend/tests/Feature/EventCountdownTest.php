<?php
namespace Tests\Feature;

use App\Http\Controllers\Panel\EventCountdownController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class EventCountdownTest extends TestCase
{
    public function test_ramadan_schedule_is_editable_and_respects_disabled_events(): void
    {
        config(['database.default'=>'sqlite','database.connections.sqlite.database'=>':memory:']);
        DB::purge('sqlite');
        $this->travelTo(\Illuminate\Support\Carbon::parse('2027-01-01'));
        (require database_path('migrations/2026_12_14_000001_create_event_countdowns.php'))->up();
        $schedule = require database_path('migrations/2026_12_14_000002_schedule_ramadan_countdown.php');
        $schedule->up();
        $controller = new EventCountdownController();
        $row = $controller->feed()->getData()->events[0];
        $this->assertEquals(strtotime('2027-02-08T00:00:00+03:30') * 1000, $row->target);
        $this->assertStringContainsString('2027-02-08T00:00', $controller->index()->with('errors', new \Illuminate\Support\ViewErrorBag())->render());
        DB::table('event_countdowns')->where('id', $row->id)->update(['enabled'=>false]);
        $schedule->up();
        $this->assertEmpty($controller->feed()->getData()->events);
    }

    public function test_schedule_and_disable(): void
    {
        config(['database.default'=>'sqlite','database.connections.sqlite.database'=>':memory:']);
        DB::purge('sqlite');
        (require database_path('migrations/2026_12_14_000001_create_event_countdowns.php'))->up();
        $controller = new EventCountdownController();
        $data = ['label'=>'تا عید','greeting'=>'عید مبارک','duration'=>10,'grace'=>24,
            'start'=>'2031-02-01T10:00','target'=>'2031-02-02T10:00'];
        $controller->save(Request::create('/', 'POST', $data + ['enabled'=>1]));
        $row = $controller->feed()->getData()->events[0];
        $this->assertEquals(strtotime('2031-02-02T10:00:00+03:30')*1000,$row->target);
        $this->assertEquals(10000,$row->duration);
        $this->assertEquals('تا عید',$row->label);
        $controller->save(Request::create('/', 'POST', $data + ['id'=>$row->id]));
        $this->assertEmpty($controller->feed()->getData()->events);
        $this->assertStringContainsString('تا عید',$controller->index()->with("errors", new \Illuminate\Support\ViewErrorBag())->render());
    }
}
