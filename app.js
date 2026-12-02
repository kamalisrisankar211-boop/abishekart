(() => {
  const notice = document.getElementById("notice");
  const ownerBtn = document.getElementById("ownerBtn");
  const modal = document.getElementById("loginModal");
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");
  const picker = document.getElementById("videoPicker");
  const BUCKET = "portfolio-videos";
  let ownerPassword = null, selectedSlot = null, videos = {};

  document.querySelectorAll(".year").forEach(e => e.textContent = new Date().getFullYear());
  function say(message, error=false) { notice.textContent=message; notice.classList.toggle("error",error); }
  function configured() {
    return window.PORTFOLIO_SUPABASE_URL && !window.PORTFOLIO_SUPABASE_URL.includes("PASTE_") &&
      window.PORTFOLIO_SUPABASE_ANON_KEY && !window.PORTFOLIO_SUPABASE_ANON_KEY.includes("PASTE_");
  }
  async function publicRequest(path) {
    const response = await fetch(`${window.PORTFOLIO_SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: window.PORTFOLIO_SUPABASE_ANON_KEY, Authorization: `Bearer ${window.PORTFOLIO_SUPABASE_ANON_KEY}` }
    });
    if (!response.ok) throw new Error("Could not load published videos.");
    return response.json();
  }
  async function adminRequest(action, slot, file=null) {
    const form = new FormData();
    form.append("action", action);
    form.append("slot", String(slot));
    if (file) form.append("file", file);
    const response = await fetch(`${window.PORTFOLIO_SUPABASE_URL}/functions/v1/portfolio-admin`, {
      method:"POST",
      headers: { apikey: window.PORTFOLIO_SUPABASE_ANON_KEY, "x-owner-password": ownerPassword },
      body: form
    });
    const result = await response.json().catch(()=>({error:"Unexpected server response"}));
    if (!response.ok) throw new Error(result.error || "Owner action failed.");
    return result;
  }
  function showVideo(slot,row) {
    const card=document.querySelector(`[data-slot="${slot}"]`);
    const frame=card.querySelector(".video-frame"), video=card.querySelector("video");
    if (row) {
      video.src=`${window.PORTFOLIO_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${row.storage_path.split("/").map(encodeURIComponent).join("/")}`;
      frame.classList.add("has-video");
      card.querySelector("h3").textContent=row.title || `Project ${slot}`;
    } else {
      video.pause(); video.removeAttribute("src"); video.load(); frame.classList.remove("has-video");
    }
  }
  function setOwnerUI(isOwner) {
    document.body.classList.toggle("owner-mode",isOwner);
    ownerBtn.textContent=isOwner?"✓ Owner Dashboard · Logout":"♙ Owner Login";
    document.querySelectorAll(".video-card").forEach(card=>{
      const slot=Number(card.dataset.slot), controls=card.querySelector(".admin-controls");
      controls.innerHTML=isOwner
        ? `<button class="icon-btn" data-action="upload" data-slot="${slot}">${videos[slot]?"↻ Replace":"＋ Upload"}</button>${videos[slot]?`<button class="icon-btn delete-btn" data-action="delete" data-slot="${slot}">× Delete</button>`:""}`
        : "";
    });
  }
  async function loadPortfolio() {
    const data=await publicRequest("portfolio_videos?select=slot,title,storage_path&order=slot.asc");
    videos={}; data.forEach(row=>videos[row.slot]=row);
    for(let slot=1;slot<=4;slot++) showVideo(slot,videos[slot]);
    setOwnerUI(!!ownerPassword);
    say(`Portfolio ready · ${Object.keys(videos).length} of 4 videos published.`);
  }
  ownerBtn.addEventListener("click",()=>{
    if(ownerPassword){ownerPassword=null;setOwnerUI(false);say("Owner mode locked. Visitors can still watch videos.");}
    else {loginError.textContent="";modal.hidden=false;document.getElementById("ownerPassword").focus();}
  });
  document.getElementById("closeModal").addEventListener("click",()=>modal.hidden=true);
  modal.addEventListener("click",e=>{if(e.target===modal)modal.hidden=true;});
  loginForm.addEventListener("submit",async e=>{
    e.preventDefault();
    const candidate=document.getElementById("ownerPassword").value;
    loginError.textContent="Checking password…";
    ownerPassword=candidate;
    try {
      await adminRequest("verify",0);
      modal.hidden=true;loginForm.reset();setOwnerUI(true);say("Owner access enabled.");
    } catch(err) {
      ownerPassword=null;loginError.textContent="Incorrect password. Please try again.";
    }
  });
  document.getElementById("videoGrid").addEventListener("click",async e=>{
    const btn=e.target.closest("button[data-action]");if(!btn||!ownerPassword)return;
    const slot=Number(btn.dataset.slot);
    if(btn.dataset.action==="upload"){selectedSlot=slot;picker.click();}
    if(btn.dataset.action==="delete"){
      if(!confirm(`Delete video from slot ${slot}? This cannot be undone.`))return;
      btn.disabled=true;say(`Deleting video ${slot}…`);
      try{await adminRequest("delete",slot);await loadPortfolio();say(`Video ${slot} deleted. It is no longer visible to visitors.`);}
      catch(err){say(err.message,true);btn.disabled=false;}
    }
  });
  picker.addEventListener("change",async()=>{
    const file=picker.files?.[0];if(!file||!selectedSlot)return;
    if(!file.type.startsWith("video/")){say("Choose a video file only.",true);picker.value="";return;}
    if(file.size>500*1024*1024){say("This video is over the 500 MB upload limit.",true);picker.value="";return;}
    const slot=selectedSlot;say(`Uploading video ${slot}… Please keep this page open.`);
    try{await adminRequest("upload",slot,file);await loadPortfolio();say(`Video ${slot} uploaded and published for everyone.`);}
    catch(err){say(err.message,true);}
    picker.value="";selectedSlot=null;
  });
  if(!configured()){say("Setup needed: add your Supabase Project URL and anon key in config.js.",true);ownerBtn.disabled=true;return;}
  loadPortfolio().catch(err=>say(err.message+" Check Supabase setup.",true));
})();