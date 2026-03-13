// Preloaded subjects
const subjects = [
    {day:'Isnin', time:'02:00 PM', duration:2, code:'LMCE1072', title:'ACADEMIC LITERACY', set:'18', room:'RF'},
    {day:'Isnin', time:'08:00 AM', duration:2, code:'TTTT1213', title:'PANGKALAN DATA', set:'9', room:'BK3'},
    {day:'Isnin', time:'11:00 AM', duration:2, code:'TTTK2103', title:'TEKNOLOGI RANGKAIAN KOMPUTER (CCNA1)', set:'9', room:'ONLINE'},
    
    {day:'Selasa', time:'02:00 PM', duration:2, code:'LMCR3353', title:'BIOTEKNOLOGI DAN MASYARAKAT', set:'3', room:'ONLINE'},
    {day:'Selasa', time:'10:00 AM', duration:2, code:'TTTK2103', title:'TEKNOLOGI RANGKAIAN KOMPUTER (CCNA1)', set:'9', room:'DM'},
    {day:'Selasa', time:'12:00 PM', duration:2, code:'TTTK3033', title:'SISTEM PENGOPERASIAN', set:'9', room:'BK10'},
    
    {day:'Rabu', time:'10:00 AM', duration:2, code:'TTTK3033', title:'SISTEM PENGOPERASIAN', set:'9', room:'ONLINE'},
    {day:'Rabu', time:'12:00 PM', duration:2, code:'TTTK1143', title:'REKABENTUK ATURCARA DAN PENYELESAIAN MASALAH', set:'5', room:'DM'},
    
    {day:'Khamis', time:'01:00 PM', duration:2, code:'TTTT1213', title:'PANGKALAN DATA', set:'9', room:'LI'},
    {day:'Khamis', time:'04:00 PM', duration:2, code:'TTTK1143', title:'REKABENTUK ATURCARA DAN PENYELESAIAN MASALAH', set:'5', room:'MP3'},
    
    {day:'Jumaat', time:'08:00 AM', duration:2, code:'LMCW1022', title:'ASAS KEUSAHAWANAN DAN INOVASI', set:'57', room:'BK10'},
    {day:'Jumaat', time:'03:00 PM', duration:2, code:'TTTT1221', title:'INOVASI DIGITAL', set:'8', room:'BK2'}
];

let tasks = [];
let currentSubject = null;

// Show view
function showView(viewId){
    document.querySelectorAll('.view').forEach(v=>v.style.display='none');
    document.getElementById(viewId).style.display='block';
    if(viewId==='timetable') renderTimetable();
    if(viewId==='assignments') renderTasks('assignment');
    if(viewId==='quizzes') renderTasks('quiz');
}
showView('timetable');

// Render timetable in order by day and time
function renderTimetable(){
    const container = document.getElementById('timetable-list');
    container.innerHTML = '';
    // Sort by day order
    const dayOrder = ['Isnin','Selasa','Rabu','Khamis','Jumaat'];
    const sorted = subjects.slice().sort((a,b)=>{
        return dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day) || timeToMinutes(a.time) - timeToMinutes(b.time);
    });
    sorted.forEach(sub=>{
        const div=document.createElement('div');
        div.className='subject';
        div.innerHTML=`<b>${sub.title} (${sub.code})</b><br>
        Day: ${sub.day}, Time: ${sub.time}, Duration: ${sub.duration}h, Set: ${sub.set}, Room: ${sub.room}
        <button onclick="openModal('${sub.title}')">Add Task</button>`;
        container.appendChild(div);
    });
}

function timeToMinutes(t){
    const [hourmin,ampm] = t.split(' ');
    let [h,m]=hourmin.split(':').map(Number);
    if(ampm==='PM' && h!==12) h+=12;
    if(ampm==='AM' && h===12) h=0;
    return h*60+m;
}

// Open task modal
function openModal(subjectName){ currentSubject=subjectName; document.getElementById('task-modal').style.display='block'; }
function closeModal(){ document.getElementById('task-modal').style.display='none'; }

// Form submit
document.getElementById('task-form').addEventListener('submit', e=>{
    e.preventDefault();
    const type=document.getElementById('task-type').value;
    const title=document.getElementById('task-title').value;
    const date=document.getElementById('task-date').value;
    const time=document.getElementById('task-time').value;
    const details=document.getElementById('task-details').value;
    tasks.push({subject:currentSubject,type,title,date,time,details,done:false});
    closeModal();
    if(type==='assignment') renderTasks('assignment'); else renderTasks('quiz');
    document.getElementById('task-form').reset();
    scheduleReminder(date,time,title);
});

// Render tasks by type
function renderTasks(type){
    const container = type==='assignment'? document.getElementById('assignments-list') : document.getElementById('quizzes-list');
    container.innerHTML='';
    subjects.forEach(sub=>{
        const subTasks = tasks.filter(t=>t.subject===sub.title && t.type===type);
        if(subTasks.length===0) return;
        const subDiv=document.createElement('div');
        subDiv.className='subject';
        const header=document.createElement('div');
        header.className='subject-header';
        header.textContent=sub.title;
        const taskList=document.createElement('div');
        taskList.className='task-list';
        taskList.style.display='block';
        subTasks.sort((a,b)=>a.done-b.done);
        subTasks.forEach(t=>{
            const tDiv=document.createElement('div');
            tDiv.className='task';
            tDiv.innerHTML=`${t.title} - ${t.date} ${t.time} <button onclick="markDone('${t.subject}','${t.title}','${t.type}')">${t.done?'Undo':'Done'}</button>`;
            taskList.appendChild(tDiv);
        });
        header.onclick=()=>{ taskList.style.display=taskList.style.display==='none'?'block':'none'; };
        subDiv.appendChild(header);
        subDiv.appendChild(taskList);
        container.appendChild(subDiv);
    });
}

// Mark task done
function markDone(subject,title,type){
    const task=tasks.find(t=>t.subject===subject && t.title===title && t.type===type);
    if(task){ task.done=!task.done; renderTasks(type); }
}

// Reminder 1 day before task
function scheduleReminder(date,time,title){
    const taskTime=new Date(date+'T'+time);
    const reminderTime=new Date(taskTime.getTime()-24*60*60*1000);
    const now=new Date();
    const diff=reminderTime-now;
    if(diff>0) setTimeout(()=>alert(`Reminder: ${title} is tomorrow!`), diff);
}
// Render tasks by type (fixed duplicate)
function renderTasks(type){
    const container = type==='assignment'? document.getElementById('assignments-list') : document.getElementById('quizzes-list');
    container.innerHTML='';
    const subjectsShown = new Set();
    subjects.forEach(sub=>{
        const subTasks = tasks.filter(t=>t.subject===sub.title && t.type===type);
        if(subTasks.length===0 || subjectsShown.has(sub.title)) return; // skip duplicates
        subjectsShown.add(sub.title);
        const subDiv=document.createElement('div');
        subDiv.className='subject';
        const header=document.createElement('div');
        header.className='subject-header';
        header.textContent=sub.title;
        const taskList=document.createElement('div');
        taskList.className='task-list';
        taskList.style.display='block';
        subTasks.sort((a,b)=>a.done-b.done);
        subTasks.forEach(t=>{
            const tDiv=document.createElement('div');
            tDiv.className='task';
            tDiv.innerHTML=`${t.title} - ${t.date} ${t.time} <button onclick="markDone('${t.subject}','${t.title}','${t.type}')">${t.done?'Undo':'Done'}</button>`;
            taskList.appendChild(tDiv);
        });
        header.onclick=()=>{ taskList.style.display=taskList.style.display==='none'?'block':'none'; };
        subDiv.appendChild(header);
        subDiv.appendChild(taskList);
        container.appendChild(subDiv);
    });
}