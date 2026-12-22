/* ============================================================
   Birdsong voices: advice from caregivers, shared by the app
   (index.html) and the survey page (share/index.html).
   ============================================================ */

/* The five questions every contributor is asked. "for" marks the
   question that speaks most to someone new, or to someone who has
   been caregiving a while. */
var VOICE_QS = [
  { k:"one",   q:"If you could tell another caregiver just one thing, what would it be?", short:"The one thing" },
  { k:"start", q:"What do you wish someone had told you at the very beginning?", short:"At the very beginning", "for":"new" },
  { k:"long",  q:"What would you say to someone who’s been at this a long time and is running on empty?", short:"For the long haul", "for":"long" },
  { k:"guilt", q:"What would you say to a caregiver who feels guilty, or like they’re never doing enough?", short:"When the guilt is loud" },
  { k:"gift",  q:"What did caregiving give you that you didn’t expect?", short:"What it gave" }
];

/* Five watercolour birds to choose from, for anyone who doesn't upload a photo. */
var AVATARS = {
  wren:     { n:"Wren",     bg:"#F1E2D3", body:"#9C7558", wing:"#76563F", breast:"#D58E70" },
  robin:    { n:"Robin",    bg:"#F5DCD2", body:"#8A6A55", wing:"#6B4F3E", breast:"#D9785A" },
  bluebird: { n:"Bluebird", bg:"#DDE7EF", body:"#6F8FB0", wing:"#557392", breast:"#D9A27C" },
  finch:    { n:"Finch",    bg:"#F3EAC9", body:"#B39A4E", wing:"#8E7A3A", breast:"#E3C15C" },
  dove:     { n:"Dove",     bg:"#E8E4EC", body:"#A9A3A6", wing:"#8D878B", breast:"#D9CFCB" }
};
var AVATAR_ORDER = ["wren", "robin", "bluebird", "finch", "dove"];

function avatarSVG(key){
  var a = AVATARS[key] || AVATARS.wren;
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="' + a.bg + '"/>' +
    '<g transform="translate(2,10) scale(.95)"><g filter="url(#wc)">' +
      '<path d="M26 60 L3 46 Q0 55 7 62 L26 70 Z" fill="' + a.wing + '"/>' +
      '<path d="M24 62 C24 41 44 30 64 34 C80 37 89 50 87 62 C85 77 69 85 51 83 C35 81 24 74 24 62 Z" fill="' + a.body + '"/>' +
      '<path d="M63 41 C79 43 87 55 85 65 C83 75 71 81 58 81 C67 70 69 53 63 41 Z" fill="' + a.breast + '"/>' +
      '<circle cx="77" cy="34" r="15.5" fill="' + a.body + '"/>' +
      '<path d="M80 38 C86 39 90 43 88 49 C84 49 79 46 78 42 Z" fill="' + a.breast + '"/>' +
      '<path d="M35 53 C46 44 63 46 69 57 C60 65 46 67 33 63 Z" fill="' + a.wing + '"/>' +
    '</g><path d="M91 32 L102 35.5 L91 38.5 Z" fill="#4A3B2E"/><circle cx="81" cy="31" r="2.3" fill="#241C16"/></g></svg>';
}
/* A voice's avatar: an uploaded photo if there is one, otherwise a bird. */
function avatarHTML(av, size){
  var st = size ? ' style="width:' + size + 'px;height:' + size + 'px"' : "";
  if (av && av.img) return '<span class="ava"' + st + '><img src="' + av.img + '" alt=""></span>';
  if (av && av.preset && AVATAR_ORDER.indexOf(av.preset) >= 0) return '<span class="ava"' + st + '><img src="/img/birds/' + av.preset + '.jpg" alt=""></span>';
  if (av && av.mono){
    var T = { sage:["#DCE4D5","#45604B"], sand:["#EDE1CC","#7A5E3A"], rose:["#F0DDD5","#8A5045"], mist:["#DCE2E8","#465A6C"], dusk:["#E2DCEA","#5B4C72"] }[av.mono] || ["#DCE4D5","#45604B"];
    var inner = av.ch ? '<text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-family="EB Garamond,Georgia,serif" font-size="46" fill="' + T[1] + '">' + String(av.ch).replace(/[<>&"]/g, "").slice(0, 1) + '</text>'
      : '<path d="M34 64 C42 50 54 40 68 36 M50 50 C48 43 50 37 55 33 C58 39 56 46 50 50 Z M58 44 C62 39 68 37 73 38 C70 44 64 46 58 44 Z" fill="none" stroke="' + T[1] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
    return '<span class="ava"' + st + '><svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="' + T[0] + '"/>' + inner + '</svg></span>';
  }
  return '<span class="ava"' + st + '>' + avatarSVG(av && av.preset) + '</span>';
}

/* "Mom (Alzheimer’s) and Dad" */
function caredForText(list){
  var parts = (list || []).filter(function(p){ return p && (p.rel || "").trim(); }).map(function(p){
    return p.rel.trim().replace(/^(My|Our|Her|His|Their)\b/, function(w){ return w.toLowerCase(); });  /* who they cared for — not the diagnosis */
  });
  if (parts.length < 2) return parts[0] || "";
  return parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
}
function voiceMeta(v){
  var who = caredForText(v.caredFor);
  return {
    name: (v.name || "").trim() || "Anonymous",
    age: v.age && v.age !== "skip" ? v.age : "",
    line: who ? (v.still === false ? "Cared for " : "Caring for ") + who : "",
    years: ""  /* how long is left out on purpose: who, not how much */
  };
}

/* Placeholder voices, until real submissions come in. Each is marked
   sample:true and shown with an "Example" tag in the app. */
var SAMPLE_VOICES = [
  { id:"rosa", sample:true, name:"Rosa", age:"50s", avatar:{ preset:"robin", img:"img/rosa.jpg" },
    caredFor:[{ rel:"Mom", cond:"Alzheimer’s" }], still:false, years:"7 years",
    a:{
      one:"You will not do this perfectly. Do it lovingly, and let that be enough.",
      start:"That it would be a marathon, not a sprint. In the first year I said yes to everything and slept four hours a night, as if I could outrun it. I wish someone had sat me down and said: pace yourself, because she’s going to need you for a long time, and you’re going to need you too.",
      long:"Go find one thing that is only yours, even if it’s small. For me it was a twenty-minute walk every morning while a neighbor sat with Mom. I used to think that walk was selfish. Now I know it’s the reason I lasted seven years.",
      guilt:"Guilt kept telling me I should be more patient, more cheerful, more everything. One day a nurse told me, “The fact that you’re worried about doing it right tells me you’re doing it right.” I wrote that on an index card and kept it on the fridge.",
      gift:"I got to know my mother as a person, not just as my mom. Even as she forgot things, there were afternoons we laughed harder than we ever had. I wouldn’t trade those afternoons for anything."
    } },
  { id:"marcus", sample:true, name:"Marcus", age:"40s", avatar:{ preset:"bluebird", img:"img/marcus.jpg" },
    caredFor:[{ rel:"My wife", cond:"breast cancer" }], still:true, years:"2 years",
    a:{
      one:"When people offer to help, say yes, and give them a specific job.",
      start:"That you’re allowed to not know what you’re doing. I thought I had to become an expert overnight. Keep one notebook for everything: questions for the doctor, medicines, who called. It took so much weight off my brain.",
      long:"You can’t pour from an empty cup is a cliché because it’s true. Ask someone to take one night a week so you can sleep. I resisted for months. The first full night of sleep I got, I cried in the morning from relief.",
      guilt:"Some days I was short with my wife, or I just wanted to be anywhere else. That doesn’t make you a bad partner. It makes you a tired person who loves someone going through something awful. Say sorry when you need to, then let it go.",
      gift:"I found out who my people are. Some friends disappeared, but others showed up in ways I never expected. Our marriage is quieter now, and deeper."
    } },
  { id:"j", sample:true, name:"J.", age:"30s", avatar:{ preset:"finch", img:"img/j.jpg" },
    caredFor:[{ rel:"Our son", cond:"type 1 diabetes" }, { rel:"My dad", cond:"Parkinson’s" }], still:true, years:"5 years",
    a:{
      one:"The guilt isn’t a measure of how well you’re doing. It’s a measure of how much you love them.",
      start:"That the first few months are the hardest, and it does get more manageable. Not easier exactly, but more familiar. You learn the rhythms. Your kitchen won’t always look like a pharmacy exploded.",
      long:"Lower the bar on everything that isn’t essential. Paper plates are fine. Frozen dinners are fine. Missing a birthday party is fine. Save your energy for the people, not the performance.",
      guilt:"Caring for two people means someone always feels like they’re getting less of me, including me. I had to accept that “enough” changes day to day. Some days enough is just everyone fed and safe, and that’s a good day.",
      gift:"Patience I didn’t know I had, and a much softer heart toward other people. When I see a parent struggling in a grocery store now, I don’t judge. I just smile, because I know."
    } }
];
