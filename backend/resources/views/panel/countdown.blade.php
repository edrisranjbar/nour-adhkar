@extends('panel.layout')
@section('title','شمارش معکوس مناسبت‌ها')
@section('content')
<style>
.eventForm{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;padding:22px;border:1px solid #85958a66;border-radius:20px;margin-block:12px}
.eventForm input:not([type=checkbox]){width:100%;display:block;padding:9px;font:inherit;border:1px solid #85958a88;border-radius:10px}
.eventForm button{background:#087f65;color:white;padding:10px;border:0;border-radius:12px;font:inherit;cursor:pointer}
.eventForm img{display:block;width:100%;max-height:90px;object-fit:contain}
.eventPreview{grid-column:1/-1;border-radius:18px;padding:22px;font-size:19px;color:#376539;background:#f3f8ef;background-size:cover;background-position:center}
.eventForm fieldset{min-width:0;grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;border:1px solid #85958a66;border-radius:12px}
.eventForm input{box-sizing:border-box}
.eventForm output{grid-column:1/-1;overflow-wrap:anywhere}
</style>
@if(session('success'))<p>{{ session('success') }}</p>@endif
@foreach($errors->all() as $error)<p>{{ $error }}</p>@endforeach
<p>تاریخ‌ها میلادی و به وقت تهران هستند. در صورت هم‌پوشانی، مناسبت نزدیک‌تر نمایش داده می‌شود. تصویر بدون نوشته و با طرح در سمت چپ انتخاب کنید.</p>
@foreach($events->prepend(null) as $event)
@php($retry = $errors->any() && old('id') == $event?->id)
<details @if($retry || (!$event && $events->count() == 1)) open @endif>
<summary>{{ $event ? $event->label.' — '.($event->enabled ? 'فعال' : 'غیرفعال') : 'افزودن مناسبت' }}</summary>
<form method="post" class="eventForm" enctype="multipart/form-data" action="{{ route('panel.countdown.save') }}">
@csrf
@if($event)<input type="hidden" name="id" value="{{ $event->id }}">@endif
<label><input name="enabled" type="checkbox" value="1" @checked($retry ? old('enabled') : $event?->enabled)> فعال</label>
<label>متن شمارش معکوس<input name="label" required maxlength="45" value="{{ $retry ? old('label') : $event?->label }}"></label>
<label>پیام تبریک<input name="greeting" required maxlength="80" value="{{ $retry ? old('greeting') : $event?->greeting }}"></label>
@foreach(['start'=>'شروع نمایش','target'=>'زمان مناسبت'] as $key=>$title)
<label>{{ $title }}<input type="datetime-local" required name="{{ $key }}" value="{{ $retry ? old($key) : ($event ? \Illuminate\Support\Carbon::createFromTimestampMs($event->$key,'Asia/Tehran')->format('Y-m-d\TH:i') : '') }}"></label>
@endforeach
<label>مدت تبریک (ثانیه)<input type="number" name="duration" min="2" max="60" required value="{{ $retry ? old('duration') : ($event?->duration ?? 10000)/1000 }}"></label>
<label>فرصت مشاهده تبریک (ساعت)<input type="number" name="grace" min="1" max="168" required value="{{ $retry ? old('grace') : ($event?->grace ?? 86400000)/3600000 }}"></label>
@foreach(['light'=>'روشن','dark'=>'تاریک'] as $key=>$title)
<div>تصویر حالت {{ $title }}<input type="file" name="{{ $key }}" accept="image/png,image/jpeg,image/webp">
@if($event?->$key)<img src="{{ asset('storage/'.$event->$key) }}"><label><input type="checkbox" name="remove_{{ $key }}"> بازگشت به طرح پیش‌فرض</label>@endif
</div>
@endforeach
<div class="eventPreview" lang="fa"></div>
<div style="grid-column:1/-1">
<p>متن فارسی را بدون زمان بنویسید. در هر ترجمه، جای زمان را با <bdi dir="ltr">{time}</bdi> مشخص کنید. برای رمضان، متن و تبریک همهٔ زبان‌ها لازم است.</p>
<button type="button" class="fillRamadan">تکمیل فیلدهای خالی با متن رمضان</button>
</div>
@foreach($languages as $code => $name)
<fieldset data-code="{{ $code }}">
<legend>{{ $name }}</legend>
@foreach(['label'=>'متن شمارش معکوس','greeting'=>'پیام تبریک'] as $field => $caption)
<label>{{ $caption }}
<input lang="{{ $code }}" dir="{{ $code === 'en' ? 'ltr' : 'rtl' }}" maxlength="{{ $field === 'label' ? 80 : 100 }}"
 name="translations[{{ $code }}][{{ $field }}]" value="{{ $retry ? old("translations.$code.$field") : ($event?->translations[$code][$field] ?? '') }}">
</label>
@endforeach
<output lang="{{ $code }}" dir="{{ $code === 'en' ? 'ltr' : 'rtl' }}"></output>
</fieldset>
@endforeach
<button>ذخیره مناسبت</button>
</form>
</details>
@endforeach
<script>
document.querySelectorAll('.eventForm').forEach(form=>{
 const preview=form.querySelector('.eventPreview');
 const defaults=@json($ramadan);
 const get=name=>form.elements.namedItem(name);
 const entry=(code,key)=>get('translations['+code+']['+key+']');
 form.querySelector('.fillRamadan').onclick=()=>{
   get('label').value ||= 'تا شروع رمضان';
   get('greeting').value ||= 'رمضان مبارک';
   for(const [code,pair] of Object.entries(defaults))
     for(const [key,value] of Object.entries(pair)) entry(code,key).value ||= value;
   refresh();
 };
 const refresh=()=>{
   const date=Date.parse(get('target').value+':00+03:30');
   const left=(date-Date.now())/1000;
   const [unit,label]=left>=86400?[86400,'روز']:left>=3600?[3600,'ساعت']:left>=60?[60,'دقیقه']:[1,'ثانیه'];
   preview.textContent=left<=0?form.elements.greeting.value:
      (Number.isFinite(left)?(unit===1?Math.ceil(left):Math.floor(left/unit)).toLocaleString('fa-IR')+' '+label+' ':'')+form.elements.label.value;
   const i=[86400,3600,60,1].indexOf(unit);
   const n=Number.isFinite(left)&&left>0?(unit===1?Math.ceil(left):Math.floor(left/unit)):3;
   const words={
     en:['day','hour','minute','second'].map(w=>n===1?w:w+'s'),
     prs:['روز','ساعت','دقیقه','ثانیه'],
     ckb:['ڕۆژ','کاتژمێر','خولەک','چرکە'],
     ur:['دن',n===1?'گھنٹہ':'گھنٹے','منٹ','سیکنڈ'],
     ar:n===1?['يوم واحد','ساعة واحدة','دقيقة واحدة','ثانية واحدة']:
        n===2?['يومان','ساعتان','دقيقتان','ثانيتان']:
        n<=10?['أيام','ساعات','دقائق','ثوانٍ']:['يومًا','ساعة','دقيقة','ثانية']
   };
   form.querySelectorAll('fieldset').forEach(group=>{
     const code=group.dataset.code;
     const prefix=code==='ar'&&n<=2?'':n.toLocaleString(code==='en'?'en':code==='ar'?'ar-EG':'fa-IR')+' ';
     const label=entry(code,'label'), greeting=entry(code,'greeting');
     label.required=greeting.required=['تا شروع رمضان','تا رمضان'].includes(get('label').value.trim())||!!(label.value||greeting.value);
     group.querySelector('output').textContent=[label.value.replace('{time}',prefix+words[code][i]),greeting.value].filter(Boolean).join(' — ');
   });
 };
 form.addEventListener('input',refresh);
 refresh();
 form.querySelectorAll('input[type=file]').forEach(input=>input.onchange=()=>{
   if(!input.files.length)return;
   const dark=input.name==='dark';
   preview.style.color=dark?'#a2d89b':'#376539';
   preview.style.backgroundImage='linear-gradient(to right,transparent,'+(dark?'#1b1e1c':'#f9fbf5')+' 50%),url('+URL.createObjectURL(input.files[0])+')';
 });
});
</script>
@endsection
