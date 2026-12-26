/* All lesson content lives here, so it can be edited without touching the layout. */
const ROLES = {
  seller: { name: "Account executive", goal: "Run a first meeting that ends with a demo booked.",
    says: "We already have GPS on every truck. Why would I pay for cameras as well?", who: "Owner of a trucking company, first meeting",
    options: [
      ["GPS is outdated. Our AI cameras do everything it does and much more.", 0, "This puts down a choice the owner made, and it isn’t the point. Netradyne says Driver•i works alongside GPS and telematics."],
      ["GPS shows where a truck is. What do you do today when you need to know how it was driven?", 1, "You respect what they already have, show the gap, and hand the conversation back to them with a question."],
      ["I can give you a good price if you sign up this month.", 0, "Price is not the concern yet. The owner is asking what the cameras would add."]] },
  sdr: { name: "SDR", goal: "Earn a second conversation in the first minute of a call.",
    says: "I’m busy. Tell me quickly what this is about.", who: "Fleet safety manager, cold call",
    options: [
      ["We’re an industry-leading AI platform built on edge computing and computer vision.", 0, "All of this may be true, but a busy manager has to work out why it matters to them."],
      ["I’ll be quick. Are you free for a 45-minute demo tomorrow?", 0, "You’ve asked for their time before giving them a reason to spend it."],
      ["We help fleets catch risky driving while it’s happening, not after an accident. How do you find out about it today?", 1, "One clear outcome in plain words, then one easy question. That is enough for a first minute."]] },
  csm: { name: "Customer success manager", goal: "Help a new customer’s managers and drivers actually use the product.",
    says: "The cameras are installed, but my drivers complain and my managers have stopped coaching.", who: "Operations head, early in the contract",
    options: [
      ["Let’s start with your safest drivers. Could managers recognise a few of them this week, before the next coaching talk?", 1, "It gives managers one small step and shows drivers that the system notices good work too."],
      ["Drivers always complain at first. They’ll get used to it.", 0, "This dismisses the problem, and coaching has already stopped. The account is at risk now."],
      ["I’ll send you the full training manual again.", 0, "They have a trust and habit problem. More reading won’t fix that."]] }
};
const SHARED = [
  { says: "My drivers will think I’m spying on them. Some of them will quit.", who: "Fleet owner",
    options: [
      ["They’ll have to accept it. Safety comes first.", 0, "The owner is worried about losing people. This makes that worry bigger."],
      ["That’s a fair worry. It also gives drivers credit for safe driving, and there’s an optional mode that detects risk without recording inside the cab.", 1, "You accept the concern first, then answer it with two facts that matter to a driver."],
      ["Don’t worry, nobody will ever look at the videos.", 0, "This isn’t true. Managers can use video for coaching. A false promise will cost you the owner’s trust."]] },
  { says: "We tried another camera. It beeped all day for nothing.", who: "Safety manager",
    options: [
      ["What was it getting wrong? I’d like to show you those exact situations in a demo.", 1, "You learn what failed, and the demo becomes the proof. You can mention the published accuracy figure there."],
      ["Ours is never wrong.", 0, "No system is never wrong. Netradyne’s published claim is “up to 99%” accuracy, with a note that results vary."],
      ["That other brand is known for being bad.", 0, "Criticising a competitor doesn’t show that you are better, and it may insult the person who chose it."]] }
];
const TERMS = [
  ["Driver•i", "The AI camera system in the vehicle.", "It analyses 100% of driving time, so a manager sees the whole trip and not just the bad moments."],
  ["In-cab coaching", "A spoken alert to the driver while they are driving.", "The driver can correct the risk before it becomes an accident."],
  ["GreenZone Score", "A driver score that counts safe and risky driving.", "Managers can explain it to a driver, and use it to decide who needs coaching and who deserves a reward."],
  ["DriverStars", "Recognition for good driving.", "Drivers hear about what they did well, which makes coaching easier to accept."],
  ["AI agents", "Software that prepares coaching and collision follow-up.", "A small safety team can look after more drivers."]
];
const QUIZ = [
  ["How much driving time does Driver•i analyse?", ["Only the seconds around an alert", "100% of driving time", "A random sample of trips"], 1, "All of it. That is why safe driving can be recognised as well as risk.", 1],
  ["What makes the GreenZone Score easier for drivers to accept?", ["It counts safe driving as well as risky driving", "Only managers can see it", "It is updated once a year"], 0, "It covers both, and drivers can see it in the app.", 1],
  ["What did Saizar report in its first six months?", ["No accidents at all", "Half the fuel cost", "50% fewer potential collision alerts"], 2, "Potential collision alerts fell 50% and distraction alerts fell 25%. Say “alerts”, not “accidents”.", 2],
  ["An owner says drivers will feel watched. What comes first?", ["Offer a discount", "Accept that the worry is fair", "Explain the camera’s technical details"], 1, "Accept the concern, then answer it. People listen better once they feel heard.", 3],
  ["Which sentence is safe to say to a customer?", ["“Netradyne states up to 99% alert accuracy, and results can vary.”", "“Our alerts are always right.”", "“You will have half as many accidents.”"], 0, "It matches the published claim. The other two promise something Netradyne doesn’t.", 3]
];
const STOPS = ["Choose your role", "Say it simply", "Tell one story", "Practise", "Knowledge check"];

const $ = s => document.querySelector(s), stage = $("#stage");
const st = { stop: 0, reached: 0, role: null, scene: 0, q: 0, answers: [], finished: false };
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const p = (text, cls = "") => el("p", { className: cls, textContent: text });
const btn = (text, fn, off = false) => el("button", { type: "button", className: "btn", textContent: text, disabled: off, onclick: fn });

function go(i) { st.stop = i; st.reached = Math.max(st.reached, i); if (i === 3) st.scene = 0; if (i === 4) { st.q = 0; st.answers = []; } render(true); }

function render(focus) {
  $("#stops").replaceChildren(...STOPS.map((s, i) => {
    const li = el("li", { className: i === st.stop && !(i === 4 && st.finished) ? "now" : i < st.reached || (i === 4 && st.finished) ? "done" : "" });
    const b = el("button", { type: "button", textContent: s, disabled: i > st.reached, onclick: () => go(i) });
    b.dataset.n = i + 1; b.setAttribute("aria-label", `Stop ${i + 1}: ${s}`);
    if (i === st.stop) b.setAttribute("aria-current", "step");
    li.append(b); return li;
  }));
  stage.replaceChildren(...[role, simple, story, practise, quiz][st.stop]());
  if (focus) { stage.focus({ preventScroll: true }); const y = stage.getBoundingClientRect().top; if (y < 70 || y > innerHeight * .6) $("#module .module").scrollIntoView(); }
}
function role() {
  const list = el("div", { className: "opts" }, ...Object.entries(ROLES).map(([k, r]) => {
    const b = el("button", { type: "button", className: "opt", onclick: () => { st.role = k; render(); stage.querySelector("[aria-pressed=true]").focus(); } }, el("b", { textContent: r.name }), r.goal);
    b.setAttribute("aria-pressed", st.role === k); return b;
  }));
  return [el("h3", { textContent: "What will you be doing at work?" }), p("Your first practice conversation depends on your role."), list, btn("Continue", () => go(1), !st.role)];
}
function simple() {
  const t = el("div", { className: "terms" }, ...TERMS.map(([n, a, b], i) => el("details", { open: i === 0 }, el("summary", { textContent: n }), p(a), p("Why the customer cares: " + b))));
  return [el("h3", { textContent: "Five terms, in plain words" }), p("Before you open each one, try saying what it means out loud. If a fleet owner wouldn’t understand your version, use the one here."), t, btn("Continue", () => go(2))];
}
function story() {
  const n = (a, b) => el("div", {}, el("strong", { textContent: a }), el("span", { textContent: b }));
  return [el("h3", { textContent: "Saizar Enterprise" }),
    p("Saizar runs more than 1,000 trailers in India. Its main concern was the safety of drivers and crew. Distracted driving and tiredness kept coming back, and older systems hadn’t solved it."),
    p("With Driver•i, drivers got feedback in the cab as things happened, and managers could coach with real examples. In the first six months the company reported:"),
    el("div", { className: "nums" }, n("50%", "fewer potential collision alerts"), n("25%", "fewer driver distraction alerts")),
    p("Tell it in that order: the worry, what changed, the result. Use the word “alerts”, because that is what was measured."),
    el("p", { className: "src" }, el("a", { href: "https://www.netradyne.com/case-study/saizar-enterprise-building-a-culture-of-safety-with-netradyne", textContent: "Read the full story on netradyne.com" })),
    btn("Continue", () => go(3))];
}
function choices(opts, isRight, done) {
  const box = el("div", { className: "opts" }), fb = el("div");
  opts.forEach((o, i) => box.append(el("button", { type: "button", className: "opt", textContent: o, onclick: e => {
    [...box.children].forEach((b, j) => { b.disabled = true; if (isRight(j)) b.classList.add("right"); });
    if (!isRight(i)) e.currentTarget.classList.add("wrong");
    fb.replaceChildren(...done(i)); fb.querySelector("button").focus({ preventScroll: true });
  } })));
  return [box, fb];
}
function practise() {
  const scenes = [ROLES[st.role || "seller"], ...SHARED], s = scenes[st.scene], last = st.scene === scenes.length - 1;
  const [box, fb] = choices(s.options.map(o => o[0]), j => s.options[j][1] === 1, i => {
    const ok = s.options[i][1];
    const why = s.options.find(o => o[1])[2];
    return [p((ok ? "Good choice. " : "Not the best one. ") + s.options[i][2] + (ok ? "" : " The highlighted reply works better: " + why.charAt(0).toLowerCase() + why.slice(1)), "fb"),
      btn(last ? "Go to the knowledge check" : "Next conversation", () => { if (last) go(4); else { st.scene++; render(true); } })];
  });
  return [el("h3", { textContent: `Conversation ${st.scene + 1} of ${scenes.length}` }), p(s.says, "quote"), p(s.who, "who"), p("What would you say?"), box, fb];
}
function quiz() {
  if (st.q >= QUIZ.length) {
    const right = st.answers.filter(Boolean).length, pass = right >= 4; st.finished = pass;
    const missed = [...new Set(QUIZ.filter((_, i) => !st.answers[i]).map(q => q[4]))];
    const out = [el("h3", { textContent: pass ? "You’re ready for a practice call" : "Almost there" }), p(`${right}/${QUIZ.length}`, "score"),
      p(pass ? "The next step would be a live role-play with your manager, using the job aid below." : "You need 4 out of 5. Go back over the stops below, then try again.")];
    if (missed.length) out.push(p("Worth reviewing: " + missed.map(i => STOPS[i]).join(", ") + "."));
    out.push(pass ? btn("Open the job aid", () => $("#jobaid").scrollIntoView()) : btn(`Review: ${STOPS[missed[0]]}`, () => go(missed[0])), btn("Take the check again", () => { st.finished = false; go(4); }));
    out.at(-1).classList.add("quiet"); return out;
  }
  const [q, opts, a, why] = QUIZ[st.q];
  const [box, fb] = choices(opts, j => j === a, i => { st.answers[st.q] = i === a;
    return [p((i === a ? "Correct. " : "Not quite. ") + why, "fb"), btn(st.q === QUIZ.length - 1 ? "See my result" : "Next question", () => { st.q++; render(true); if (st.q >= QUIZ.length) render(); })]; });
  return [p(`Question ${st.q + 1} of ${QUIZ.length}`, "who"), el("h3", { textContent: q }), box, fb];
}
$("#print").onclick = () => print();
render();
