(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  const screens = $$(".screen");
  const state = {
    playerName: "",
    difficulty: "easy",
    currentLevel: 1,
    unlockedLevel: 1,
    unlockedCards: new Set(),
    score: 0,
    combo: 0,
    highestCombo: 0,
    hearts: 5,
    hits: 0,
    misses: 0,
    correctAnswers: 0,
    totalQuestions: 0,
    energy: 0,
    energyActive: false,
    sound: true,
    playing: false,
    paused: false,
    round: 0,
    quizIndex: 0,
    levelQuestions: [],
    tileQueue: [],
    activeTiles: [],
    chartStart: 0,
    raf: null,
    levelFinished: false
  };

  const difficulty = {
    easy: { speed: 0.34, hearts: 5, hit: 155 },
    normal: { speed: 0.42, hearts: 4, hit: 125 },
    hard: { speed: 0.5, hearts: 3, hit: 100 }
  };

  const levels = [
    {
      id: 1, title: "Melodi Sebuah Gagasan", year: "1961",
      focus: "Cadangan pembentukan Malaysia dan tujuan utamanya.",
      reward: "Kad Gagasan Malaysia", instrument: "🎹 Piano",
      keywords: ["27 Mei 1961","Tunku Abdul Rahman","Gagasan Malaysia","Ancaman komunis"],
      fact: "Pada 27 Mei 1961, Tunku Abdul Rahman mengemukakan gagasan pembentukan Malaysia."
    },
    {
      id: 2, title: "Irama Perpaduan", year: "1961–1962",
      focus: "Usaha penerangan, rundingan dan mendapatkan sokongan.",
      reward: "Kad JPPM", instrument: "🎻 Violin",
      keywords: ["JPPM","Rundingan","Sokongan rakyat","Kerjasama"],
      fact: "JPPM membantu memberikan penerangan dan mendapatkan sokongan terhadap pembentukan Malaysia."
    },
    {
      id: 3, title: "Simfoni Suara Rakyat", year: "1962",
      focus: "Suruhanjaya Cobbold dan Referendum Singapura.",
      reward: "Kad Suruhanjaya Cobbold", instrument: "🥁 Dram",
      keywords: ["Suruhanjaya Cobbold","Sabah","Sarawak","Referendum Singapura"],
      fact: "Suruhanjaya Cobbold meninjau pandangan penduduk Sabah dan Sarawak."
    },
    {
      id: 4, title: "Harmoni Persetujuan", year: "1962–1963",
      focus: "JAK, hak Sabah dan Sarawak serta Perjanjian Malaysia.",
      reward: "Kad JAK dan Perjanjian Malaysia", instrument: "🎺 Trompet",
      keywords: ["JAK","Hak Sabah","Hak Sarawak","Perjanjian Malaysia"],
      fact: "JAK membincangkan hak dan kepentingan Sabah dan Sarawak."
    },
    {
      id: 5, title: "Konsert Malaysia 1963", year: "16 September 1963",
      focus: "Pengisytiharan Malaysia dan kepentingannya.",
      reward: "Kad Pengisytiharan Malaysia", instrument: "🎼 Orkestra",
      keywords: ["16 September 1963","Hari Malaysia","Sabah","Sarawak"],
      fact: "Malaysia diisytiharkan pada 16 September 1963."
    }
  ];

  const questions = [
    {level:1,q:"Siapakah yang mengemukakan gagasan pembentukan Malaysia?",o:["Tun Abdul Razak","Tunku Abdul Rahman","Donald Stephens","Temenggong Jugah"],a:1,e:"Tunku Abdul Rahman mengemukakan gagasan pembentukan Malaysia."},
    {level:1,q:"Bilakah gagasan pembentukan Malaysia dikemukakan?",o:["27 Mei 1961","31 Ogos 1957","16 September 1963","9 Julai 1963"],a:0,e:"Gagasan tersebut dikemukakan pada 27 Mei 1961."},
    {level:1,q:"Di manakah cadangan itu disampaikan?",o:["Kuala Lumpur","Kuching","Hotel Adelphi, Singapura","London"],a:2,e:"Cadangan tersebut disampaikan di Hotel Adelphi, Singapura."},
    {level:1,q:"Apakah antara tujuan pembentukan Malaysia?",o:["Mengurangkan kerjasama","Mempercepat kemerdekaan wilayah","Menutup perdagangan","Memisahkan semua wilayah"],a:1,e:"Pembentukan Malaysia membantu mempercepat kemerdekaan wilayah yang terlibat."},
    {level:2,q:"Apakah singkatan Jawatankuasa Perundingan Perpaduan Malaysia?",o:["JAK","JPPM","SPM","JPM"],a:1,e:"Singkatan yang betul ialah JPPM."},
    {level:2,q:"Apakah tujuan utama JPPM?",o:["Menghapuskan pilihan raya","Memberi penerangan dan mendapatkan sokongan","Membina sekolah","Menentukan mata wang"],a:1,e:"JPPM memberikan penerangan dan mendapatkan sokongan terhadap gagasan Malaysia."},
    {level:2,q:"Nilai penting dalam proses rundingan ialah...",o:["Mementingkan diri","Kerjasama dan toleransi","Persaingan","Kekerasan"],a:1,e:"Kerjasama dan toleransi membantu pihak terlibat mencapai persetujuan."},
    {level:3,q:"Badan yang meninjau pandangan penduduk Sabah dan Sarawak ialah...",o:["JPPM","Suruhanjaya Cobbold","JAK","Parlimen"],a:1,e:"Suruhanjaya Cobbold meninjau pandangan penduduk Sabah dan Sarawak."},
    {level:3,q:"Wilayah manakah yang menjalankan referendum?",o:["Sabah","Sarawak","Singapura","Persekutuan Tanah Melayu"],a:2,e:"Referendum dijalankan di Singapura."},
    {level:3,q:"Apakah maksud referendum?",o:["Perjanjian perdagangan","Pungutan suara rakyat","Mesyuarat guru","Pertandingan"],a:1,e:"Referendum ialah pungutan suara untuk mendapatkan pandangan rakyat."},
    {level:4,q:"Apakah singkatan Jawatankuasa Antara Kerajaan?",o:["JAK","JPPM","MA63","SPR"],a:0,e:"Singkatan bagi Jawatankuasa Antara Kerajaan ialah JAK."},
    {level:4,q:"Apakah tujuan JAK?",o:["Membincangkan hak Sabah dan Sarawak","Membina lapangan terbang","Mengubah lagu kebangsaan","Menentukan sukan negara"],a:0,e:"JAK membincangkan hak dan kepentingan Sabah dan Sarawak."},
    {level:4,q:"Dokumen penting yang berkaitan dengan pembentukan Malaysia ialah...",o:["Perjanjian Malaysia","Rukun Negara","Penyata Razak","Piagam ASEAN"],a:0,e:"Perjanjian Malaysia ialah dokumen penting dalam proses pembentukan Malaysia."},
    {level:5,q:"Bilakah Malaysia diisytiharkan?",o:["31 Ogos 1957","16 September 1963","27 Mei 1961","9 Ogos 1965"],a:1,e:"Malaysia diisytiharkan pada 16 September 1963."},
    {level:5,q:"Sambutan pada 16 September dikenali sebagai...",o:["Hari Kebangsaan","Hari Malaysia","Hari Guru","Hari Merdeka Sabah"],a:1,e:"16 September disambut sebagai Hari Malaysia."},
    {level:5,q:"Wilayah yang terlibat pada tahun 1963 ialah...",o:["Tanah Melayu, Sabah, Sarawak dan Singapura","Tanah Melayu sahaja","Sabah dan Sarawak sahaja","Brunei dan Thailand"],a:0,e:"Pembentukan Malaysia melibatkan Persekutuan Tanah Melayu, Sabah, Sarawak dan Singapura."}
  ];

  let audioCtx = null;

  function showScreen(id) {
    screens.forEach(s => s.classList.remove("active"));
    $("#" + id).classList.add("active");
    window.scrollTo({top:0,behavior:"smooth"});
  }

  function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  }

  function tone(freq=440, duration=.14, type="triangle", gain=.12) {
    if (!state.sound) return;
    ensureAudio();
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(0.001,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(gain,audioCtx.currentTime+.015);
    g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+duration);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime+duration+.02);
  }

  function toast(text) {
    const t=$("#toast"); t.textContent=text; t.classList.add("show");
    clearTimeout(t._timer); t._timer=setTimeout(()=>t.classList.remove("show"),1900);
  }

  function renderLevelMap() {
    $("#mapPlayer").textContent=state.playerName || "Pemain";
    $("#levelMap").innerHTML=levels.map(l=>{
      const locked=l.id>state.unlockedLevel;
      return `<button class="level-card level-${l.id} ${locked?"locked":""}" data-level="${l.id}" ${locked?"disabled":""}>
        <span class="num">${l.id}</span><span class="lock">${locked?"🔒":state.unlockedCards.has(l.id)?"✅":"♪"}</span>
        <h2>${l.title}</h2><b>${l.year}</b><p>${l.focus}</p>
        <span class="reward">${l.instrument}</span>
      </button>`;
    }).join("");
    $$(".level-card:not(.locked)").forEach(btn=>btn.addEventListener("click",()=>{
      state.currentLevel=Number(btn.dataset.level);
      showScreen("tutorialScreen");
    }));
  }

  function renderCollection() {
    $("#collectionGrid").innerHTML=levels.map(l=>{
      const unlocked=state.unlockedCards.has(l.id);
      return `<article class="history-card ${unlocked?"":"locked"}">
        <span class="eyebrow">${unlocked?l.year:"🔒 Belum dibuka"}</span>
        <h2>${unlocked?l.reward:"Kad Misteri "+l.id}</h2>
        <p>${unlocked?l.fact:"Selesaikan tahap ini untuk membuka fakta sejarah."}</p>
        <b>${unlocked?l.instrument:""}</b>
      </article>`;
    }).join("");
  }

  function resetLevel() {
    state.score=0; state.combo=0; state.highestCombo=0; state.hits=0; state.misses=0;
    state.correctAnswers=0; state.totalQuestions=0; state.energy=0; state.energyActive=false;
    state.hearts=difficulty[state.difficulty].hearts; state.round=0; state.quizIndex=0;
    state.levelFinished=false; state.activeTiles=[]; state.tileQueue=[];
    state.levelQuestions=shuffle(questions.filter(q=>q.level===state.currentLevel)).slice(0,3);
    updateHud();
  }

  function buildChart(round) {
    const level=levels[state.currentLevel-1];
    const arr=[]; let t=900; const count=round===2?26:20;
    for(let i=0;i<count;i++){
      const lane=(i*3+round+state.currentLevel)%4;
      let type="normal", label="";
      if(i%6===2){type="history";label=level.keywords[(i+round)%level.keywords.length]}
      if(i===count-4){type="golden";label="?"}
      if(i%11===7){type="combo";label="×2"}
      arr.push({time:t,lane,type,label,id:`${round}-${i}`});
      t += 520 + ((i%4===0)?120:0);
    }
    return arr;
  }

  function startLevel() {
    resetLevel();
    showScreen("gameScreen");
    $("#hudLevel").textContent=state.currentLevel;
    $("#factTitle").textContent=levels[state.currentLevel-1].title;
    $("#factText").textContent=levels[state.currentLevel-1].fact;
    countdown(()=>startRound());
  }

  function countdown(done){
    const c=$("#countdown"); let n=3; c.textContent=n;
    tone(392,.12);
    const timer=setInterval(()=>{
      n--;
      if(n>0){c.textContent=n;tone(392,.12)}
      else if(n===0){c.textContent="MAIN!";tone(659,.25)}
      else{clearInterval(timer);c.textContent="";done()}
    },700);
  }

  function startRound(){
    state.round++;
    $("#milestoneProgress").textContent=`Pusingan ${state.round} / 3`;
    state.tileQueue=buildChart(state.round-1);
    state.activeTiles=[];
    state.chartStart=performance.now();
    state.playing=true; state.paused=false;
    cancelAnimationFrame(state.raf);
    state.raf=requestAnimationFrame(loop);
  }

  function loop(now){
    if(!state.playing || state.paused) return;
    const elapsed=now-state.chartStart;
    while(state.tileQueue.length && state.tileQueue[0].time<=elapsed+1500){
      spawnTile(state.tileQueue.shift(),elapsed);
    }
    updateTiles(elapsed);
    const allDone=!state.tileQueue.length && !state.activeTiles.length;
    if(allDone){
      state.playing=false;
      if(state.hearts<=0) return gameOver();
      setTimeout(()=>showQuiz(),500);
      return;
    }
    state.raf=requestAnimationFrame(loop);
  }

  function spawnTile(data,elapsed){
    const lane=$(`.lane[data-lane="${data.lane}"]`);
    const el=document.createElement("div");
    el.className=`tile ${data.type}`;
    el.textContent=data.label || "♪";
    lane.appendChild(el);
    state.activeTiles.push({...data,el,spawnElapsed:elapsed,targetTime:data.time+1500,hit:false});
  }

  function updateTiles(elapsed){
    const board=$("#gameBoard");
    const boardH=board.clientHeight;
    const targetY=boardH-115;
    state.activeTiles=[...state.activeTiles].filter(tile=>{
      if(tile.hit) return false;
      const progress=(elapsed-(tile.targetTime-1500))/1500;
      const y=-90+(targetY+90)*progress;
      tile.el.style.transform=`translateY(${y}px)`;
      if(elapsed-tile.targetTime>difficulty[state.difficulty].hit+80){
        missTile(tile);
        return false;
      }
      return true;
    });
  }

  function handleLane(laneIndex){
    if(!state.playing || state.paused) return;
    pressKey(laneIndex);
    const elapsed=performance.now()-state.chartStart;
    const candidates=state.activeTiles.filter(t=>!t.hit && t.lane===laneIndex);
    if(!candidates.length){tone(150,.08,"sawtooth",.04);return}
    candidates.sort((a,b)=>Math.abs(elapsed-a.targetTime)-Math.abs(elapsed-b.targetTime));
    const tile=candidates[0], delta=Math.abs(elapsed-tile.targetTime), window= difficulty[state.difficulty].hit;
    if(delta<=window){
      let judge="BAIK!", pts=50;
      if(delta<window*.35){judge="SEMPURNA!";pts=100}
      else if(delta<window*.7){judge="HEBAT!";pts=75}
      hitTile(tile,judge,pts);
    }
  }

  function hitTile(tile,judge,pts){
    tile.hit=true; tile.el.classList.add("hit");
    setTimeout(()=>tile.el.remove(),220);
    state.activeTiles=state.activeTiles.filter(t=>t!==tile);
    state.hits++; state.combo++; state.highestCombo=Math.max(state.highestCombo,state.combo);
    let bonus=1;
    if(state.combo>=50) bonus=3; else if(state.combo>=30) bonus=2; else if(state.combo>=20) bonus=1.5; else if(state.combo>=10) bonus=1.2;
    if(tile.type==="golden") pts+=150;
    if(tile.type==="history") pts+=50;
    if(tile.type==="combo") pts*=2;
    if(state.energyActive) pts*=2;
    state.score+=Math.round(pts*bonus);
    state.energy=Math.min(100,state.energy+(tile.type==="history"?12:5));
    if(state.energy>=100&&!state.energyActive) activateEnergy();
    if(tile.type==="history"){
      $("#factText").textContent=`Not Sejarah: ${tile.label}`;
      toast(`Fakta dikutip: ${tile.label}`);
    }
    tone([261.63,293.66,329.63,392][tile.lane],.18,"triangle",.14);
    judgeText(judge);
    updateHud();
  }

  function missTile(tile){
    tile.hit=true; tile.el.remove();
    state.misses++; state.combo=0;
    if(state.misses%3===0) state.hearts=Math.max(0,state.hearts-1);
    tone(120,.09,"sawtooth",.05);
    judgeText("TERLEPAS!");
    updateHud();
  }

  function pressKey(lane){
    const key=$(`.piano-key[data-lane="${lane}"]`);
    const ln=$(`.lane[data-lane="${lane}"]`);
    key.classList.add("active");ln.classList.add("active-lane");
    setTimeout(()=>{key.classList.remove("active");ln.classList.remove("active-lane")},110);
  }

  function judgeText(text){
    const el=$("#judgeText");el.textContent=text;el.classList.remove("show");void el.offsetWidth;el.classList.add("show");
  }

  function activateEnergy(){
    state.energyActive=true;
    toast("TENAGA SEJARAH DIAKTIFKAN!");
    tone(523,.45,"sine",.16);
    $("#gameBoard").classList.add("energy-mode");
    setTimeout(()=>{
      state.energyActive=false;state.energy=0;$("#gameBoard").classList.remove("energy-mode");updateHud();
    },8000);
  }

  function updateHud(){
    $("#hudScore").textContent=state.score.toLocaleString();
    $("#hudCombo").textContent=state.combo;
    const total=state.hits+state.misses;
    $("#hudAccuracy").textContent=`${total?Math.round(state.hits/total*100):100}%`;
    $("#hudHearts").textContent="♥".repeat(state.hearts)+"♡".repeat(Math.max(0,difficulty[state.difficulty].hearts-state.hearts));
    $("#energyBar").style.width=`${state.energy}%`;
    $("#energyText").textContent=`${Math.round(state.energy)}%`;
  }

  function showQuiz(){
    state.totalQuestions++;
    const q=state.levelQuestions[state.quizIndex] || state.levelQuestions[0];
    $("#quizQuestion").textContent=q.q;
    $("#quizFeedback").innerHTML="";
    $("#nextQuizBtn").classList.add("hidden");
    $("#quizOptions").innerHTML=q.o.map((opt,i)=>`<button class="quiz-option" data-index="${i}">${String.fromCharCode(65+i)}. ${opt}</button>`).join("");
    $$(".quiz-option").forEach(btn=>btn.addEventListener("click",()=>answerQuiz(btn,q)));
    showScreen("quizScreen");
  }

  function answerQuiz(btn,q){
    const chosen=Number(btn.dataset.index);
    $$(".quiz-option").forEach(b=>b.disabled=true);
    $$(".quiz-option")[q.a].classList.add("correct");
    if(chosen===q.a){
      btn.classList.add("correct"); state.correctAnswers++; state.score+=500; tone(784,.35,"triangle",.15);
      $("#quizFeedback").innerHTML=`<b>✅ Hebat! Jawapan anda tepat.</b><br>${q.e}`;
    } else {
      btn.classList.add("wrong"); tone(160,.2,"sawtooth",.06);
      $("#quizFeedback").innerHTML=`<b>💡 Hampir tepat. Jawapan yang betul telah ditunjukkan.</b><br>${q.e}`;
    }
    $("#nextQuizBtn").classList.remove("hidden");
  }

  function continueAfterQuiz(){
    state.quizIndex++;
    if(state.round<3){
      showScreen("gameScreen");
      countdown(()=>startRound());
    } else finishLevel();
  }

  function finishLevel(){
    state.levelFinished=true;
    state.unlockedCards.add(state.currentLevel);
    state.unlockedLevel=Math.max(state.unlockedLevel,Math.min(5,state.currentLevel+1));
    const total=state.hits+state.misses;
    const accuracy=total?Math.round(state.hits/total*100):0;
    const quizPct=state.totalQuestions?state.correctAnswers/state.totalQuestions*100:0;
    const overall=Math.round((accuracy+quizPct)/2);
    const stars=overall>=90?3:overall>=70?2:1;
    $("#resultTitle").textContent=stars===3?"Luar biasa, Maestro Sejarah!":stars===2?"Syabas! Melodi semakin lengkap.":"Bagus! Teruskan latihan.";
    $("#stars").textContent="★ ".repeat(stars)+"☆ ".repeat(3-stars);
    $("#resultScore").textContent=state.score.toLocaleString();
    $("#resultAccuracy").textContent=`${accuracy}%`;
    $("#resultCombo").textContent=state.highestCombo;
    $("#resultQuiz").textContent=`${state.correctAnswers}/${state.totalQuestions}`;
    const l=levels[state.currentLevel-1];
    $("#rewardCard").innerHTML=`<b>🏆 Ganjaran Dibuka: ${l.reward}</b><p>${l.fact}</p>`;
    $("#nextLevelBtn").classList.toggle("hidden",state.currentLevel>=5);
    showScreen("resultScreen");
    renderCollection();
  }

  function gameOver(){
    openModal("Melodi Terhenti!","Jangan putus asa. Setiap pemuzik hebat pernah melakukan kesilapan!",[
      ["Cuba Semula",()=>{closeModal();startLevel()}],
      ["Kembali ke Peta",()=>{closeModal();renderLevelMap();showScreen("levelScreen")}]
    ]);
  }

  function pauseGame(){
    if(!state.playing)return;
    state.paused=true;
    openModal("Permainan Dijeda","Tarik nafas dan sambung apabila bersedia.",[
      ["Sambung",()=>{closeModal();state.paused=false;state.chartStart=performance.now()-(state._pausedElapsed||0);state.raf=requestAnimationFrame(loop)}],
      ["Mula Semula",()=>{closeModal();startLevel()}],
      ["Keluar ke Peta",()=>{closeModal();state.playing=false;cancelAnimationFrame(state.raf);renderLevelMap();showScreen("levelScreen")}]
    ]);
    state._pausedElapsed=performance.now()-state.chartStart;
  }

  function openModal(title,text,actions){
    $("#modalTitle").textContent=title;$("#modalText").textContent=text;
    $("#modalActions").innerHTML="";
    actions.forEach(([label,fn],i)=>{
      const b=document.createElement("button");b.className=`btn ${i===0?"btn-primary":"btn-secondary"}`;b.textContent=label;b.addEventListener("click",fn);$("#modalActions").appendChild(b);
    });
    $("#modal").classList.remove("hidden");
  }
  function closeModal(){ $("#modal").classList.add("hidden") }

  function shuffle(arr){
    const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
  }

  function init(){
    let p=0;const bar=$("#loadingBar"),txt=$("#loadingText");
    const timer=setInterval(()=>{p+=Math.floor(Math.random()*10)+3;if(p>=100){p=100;clearInterval(timer);setTimeout(()=>showScreen("menuScreen"),350)}bar.style.width=p+"%";txt.textContent=p+"%"},90);

    $("#startBtn").addEventListener("click",()=>showScreen("profileScreen"));
    $("#howBtn").addEventListener("click",()=>showScreen("tutorialScreen"));
    $("#collectionBtn").addEventListener("click",()=>{renderCollection();showScreen("collectionScreen")});
    $("#collectionBackBtn").addEventListener("click",()=>showScreen("menuScreen"));
    $("#homeBtn").addEventListener("click",()=>{state.playing=false;cancelAnimationFrame(state.raf);showScreen("menuScreen")});
    $("#soundBtn").addEventListener("click",()=>{state.sound=!state.sound;$("#soundBtn").textContent=state.sound?"🔊":"🔇";if(state.sound)tone(523,.12);toast(state.sound?"Bunyi dihidupkan":"Bunyi dimatikan")});

    $$(".difficulty").forEach(btn=>btn.addEventListener("click",()=>{
      $$(".difficulty").forEach(b=>b.classList.remove("active"));btn.classList.add("active");state.difficulty=btn.dataset.difficulty;
    }));

    $("#beginBtn").addEventListener("click",()=>{
      const name=$("#playerName").value.trim();
      if(!name){$("#nameError").textContent="Quillo belum tahu nama anda. Taip nama dahulu!";return}
      $("#nameError").textContent="";state.playerName=name;renderLevelMap();showScreen("levelScreen");toast(`Selamat datang, ${name}!`);
    });

    $("#tutorialStartBtn").addEventListener("click",()=>{ensureAudio();if(!state.playerName){showScreen("profileScreen")}else startLevel()});
    $("#pauseBtn").addEventListener("click",pauseGame);
    $("#nextQuizBtn").addEventListener("click",continueAfterQuiz);
    $("#replayBtn").addEventListener("click",startLevel);
    $("#backMapBtn").addEventListener("click",()=>{renderLevelMap();showScreen("levelScreen")});
    $("#nextLevelBtn").addEventListener("click",()=>{state.currentLevel=Math.min(5,state.currentLevel+1);showScreen("tutorialScreen")});

    const keyMap={KeyD:0,KeyF:1,KeyJ:2,KeyK:3};
    document.addEventListener("keydown",e=>{
      if(e.repeat)return;
      if(keyMap[e.code]!==undefined){e.preventDefault();handleLane(keyMap[e.code])}
      if(e.code==="Escape"&&state.playing)pauseGame();
    });
    $$(".piano-key").forEach(btn=>{
      const lane=Number(btn.dataset.lane);
      btn.addEventListener("pointerdown",e=>{e.preventDefault();handleLane(lane)});
    });
  }

  init();
})();
