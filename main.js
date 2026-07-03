let activeEvent=null;
const $=s=>document.querySelector(s);

function msg(t,ok=false){
  const el=$('#msg');
  if(!el) return;
  el.className='msg '+(ok?'ok':'err');
  el.textContent=t;
}

function showSuccess(){
  $('#form').style.display='none';
  $('#successPanel').classList.remove('hide');
  window.scrollTo({top:0,behavior:'smooth'});
}

async function load(){
  try{
    const r=await fetch('/api/active-event');
    const j=await r.json();
    activeEvent=j.event;
    if(!activeEvent){
      $('#eventName').textContent='현재 운영 중인 일정이 없습니다';
      $('#form').style.display='none';
      return;
    }
    $('#eventName').textContent=activeEvent.name;
    $('#eventDate').textContent=[activeEvent.start_date,activeEvent.end_date].filter(Boolean).join(' ~ ');
  }catch(e){
    $('#eventName').textContent='일정을 불러오지 못했습니다';
  }
}

$('#form').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!activeEvent)return;

  const programs=[...document.querySelectorAll('input[name=program]:checked')].map(x=>x.value);
  if(programs.length===0){
    return msg('체험한 프로그램을 1개 이상 선택해 주세요.');
  }

  const name=$('#name').value.trim();
  const review=$('#review').value.trim();
  if(!name){
    return msg('이름을 입력해 주세요.');
  }
  if(!review){
    return msg('후기를 작성해 주세요.');
  }

  const btn=$('#submitBtn');
  btn.disabled=true;
  btn.textContent='등록 중...';

  try{
    const body={event_id:activeEvent.id,programs,name,review};
    const r=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json();
    if(!r.ok){
      btn.disabled=false;
      btn.textContent='후기 등록하기';
      return msg(j.error||'등록 실패');
    }
    $('#form').reset();
    showSuccess();
  }catch(err){
    btn.disabled=false;
    btn.textContent='후기 등록하기';
    msg('등록 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
  }
});

const again=$('#writeAgain');
if(again){
  again.addEventListener('click',()=>{
    $('#successPanel').classList.add('hide');
    $('#form').style.display='block';
    $('#submitBtn').disabled=false;
    $('#submitBtn').textContent='후기 등록하기';
    msg('',true);
  });
}

load();
