/* Missions and "What if" buttons for every module, used by play.js (the format is explained there).
   badge: the title you earn. main: controls that stay visible, the others fold away (default: the first three).
   tries: [button, settings]. A mission must not be solved already when the page opens.
   Check them all with: node .github/scripts/try_missions.js */
window.MISSIONS = {
  /* ---------- Physics ---------- */
  "Physics/black-hole": { badge: "Light tamer", main: ["mass", "aim", "disk"], tries: [["the Sun were a black hole?", { mass: 3 }], ["nothing fell in?", { disk: 0 }], ["light went straight?", { bend: 0 }]], goals: [
    { t: "Let a ray of light escape after gravity has bent it by more than 150 degrees.", hint: "Move “Aim a light ray” slowly towards 2.6. Do not go below it.", ok: s => s.v("aim") >= 2.6 && s.v("aim") <= 2.76 && Math.abs(s.v("aim") - 2.7) > 0.005, how: { aim: 2.65 } },
    { t: "Catch a ray of light: let the black hole swallow it.", hint: "Aim closer than 2.6 horizon radii, but not at the very middle.", ok: s => s.v("aim") < 2.59 && s.v("aim") > 0.5, how: { aim: 2 } },
    { t: "Crush the Earth into a black hole. How large is it?", hint: "Look into the list of masses.", ok: s => s.v("mass") === 4, how: { mass: 4 } }] },
  "Physics/rainbow": { badge: "Rainbow hunter", tries: [["the prism were water?", { mode: 0, glass: 2 }], ["there were two rainbows?", { mode: 2, second: 1, sun: 5 }]], goals: [
    { t: "Make the colours spread by more than 7 degrees with the prism.", hint: "Use dense glass and tilt the prism a little less.", ok: s => s.tab("mode") === 0 && s.d("Spread") > 7, how: { mode: 0, glass: 0, tilt: 54 } },
    { t: "Raise the Sun until the rainbow is gone.", hint: "The bow is always 42 degrees away from the point opposite the Sun.", ok: s => s.tab("mode") === 2 && s.v("sun") >= 42.5, how: { mode: 2, sun: 45 } },
    { t: "Look into a raindrop and make the light bounce twice.", hint: "Open the raindrop and look for a tick box.", ok: s => s.tab("mode") === 1 && s.on("two"), how: { mode: 1, two: 1 } }] },
  "Physics/solar-system": { badge: "Space pilot", tries: [["I visit Saturn?", { focus: 5 }], ["I visit Mars?", { focus: 3 }], ["time ran faster?", { speed: 5 }]], goals: [
    { t: "Fly to the planet with the famous rings.", hint: "It is the sixth planet.", ok: s => s.text("focus") === "5", how: { focus: 5 } },
    { t: "Find the hottest planet.", hint: "It is not the closest one to the Sun. Thick clouds keep the heat in.", ok: s => s.text("focus") === "1", how: { focus: 1 } },
    { t: "Show the true distances of the planets.", hint: "There is a tick box for it. Look how empty space really is.", ok: s => s.on("linear"), how: { linear: 1 } }] },
  "Physics/electric-fields": { badge: "Field artist", tries: [["both were positive?", { set: 1 }], ["there were two plates?", { set: 4 }], ["they were unequal?", { set: 5 }]], goals: [
    { t: "Build two charged plates and look at the even field between them.", hint: "Choose from the list at the top.", ok: s => s.v("set") === 4, how: { set: 4 } },
    { t: "Find a place where the voltage is higher than 5 volts.", hint: "Drag the white marker close to a positive charge.", ok: s => s.d("Voltage") > 5, how: { set: 1, size: 5 } }] },
  "Physics/aurora": { badge: "Northern Lights maker", main: ["pitch", "shell", "storm"], tries: [["it were antimatter?", { charge: -1 }], ["there were a huge storm?", { storm: 9 }], ["it had little energy?", { energy: 0.4 }]], goals: [
    { t: "Raise the strongest storm that exists.", hint: "The scale for storms ends at 9.", ok: s => s.v("storm") === 9, how: { storm: 9 } },
    { t: "Send a proton down into the air: launch it inside the loss cone.", hint: "Launch it almost along the field line, at a small angle.", ok: s => s.v("pitch") < 16, how: { pitch: 8, launch: 1 } },
    { t: "Make a proton turn back close to the equator, below 12 degrees.", hint: "Launch it almost straight across the field line.", ok: s => s.d("Turns back at") < 12, how: { pitch: 75 } }] },
  "Physics/double-pendulum": { badge: "Chaos master", main: ["a1", "a2", "place"], tries: [["we were on Jupiter?", { place: 24.79 }], ["we were on the Moon?", { place: 1.62 }], ["it started small?", { a1: 15, a2: 20 }]], goals: [
    { t: "Find a start without chaos: both arms swing gently.", hint: "Use small angles, below 25 degrees.", ok: s => Math.abs(s.v("a1")) <= 25 && Math.abs(s.v("a2")) <= 25, how: { a1: 15, a2: 15 } },
    { t: "Start with both arms almost straight up.", hint: "180 degrees is straight up.", ok: s => Math.abs(s.v("a1")) >= 170 && Math.abs(s.v("a2")) >= 170, how: { a1: 175, a2: 178 } },
    { t: "Make the 41 copies start a billion times closer together, and see whether that helps.", hint: "Move the slider for the difference between the copies.", ok: s => s.v("gap") >= 8, how: { gap: 9 } }] },
  "Physics/wave-interference": { badge: "Wave tamer", tries: [["the waves were longer?", { lambda: 2.8 }], ["there were only one source?", { second: 0 }], ["they were out of step?", { phase: 180 }]], goals: [
    { t: "Make the middle line go calm.", hint: "The two sources must work against each other: half a turn out of step.", ok: s => s.v("phase") === 180, how: { phase: 180 } },
    { t: "Get many calm lines: at least 10.", hint: "Short waves and sources that are far apart.", ok: s => s.v("lambda") <= 1 && s.v("sep") >= 5.4, how: { lambda: 0.8, sep: 6 } },
    { t: "Get no calm line at all, with both sources on.", hint: "Put them closer together than half a wave.", ok: s => s.on("second") && s.v("phase") === 0 && s.v("sep") < s.v("lambda") / 2, how: { second: 1, phase: 0, lambda: 3, sep: 0.8 } }] },
  "Physics/scale-of-universe": { badge: "Traveller of scales", tries: [["I see an ant?", { jump: 11 }], ["I see the Milky Way?", { jump: 23 }], ["I go as small as possible?", { jump: 0 }]], goals: [
    { t: "Find the virus that stopped the world in 2020.", hint: "It is about a tenth of a thousandth of a millimetre wide.", ok: s => s.v("zoom") > -7.6 && s.v("zoom") < -6.2, how: { jump: 7 } },
    { t: "Zoom out until you see the whole observable universe.", hint: "It is the last stop on the scale.", ok: s => s.v("zoom") > 26, how: { jump: 26 } }] },
  "Physics/projectiles": { badge: "Master thrower", main: ["world", "speed", "angle", "air"], tries: [["we were on the Moon?", { world: 1 }], ["we threw a football?", { ball: 1, air: 1 }], ["we were on Venus?", { world: 4, air: 1 }]], goals: [
    { t: "Hit the target: throw exactly 30 metres on Earth (between 29.5 and 30.5).", hint: "Two angles work at 20 metres per second: a flat one and a steep one.", ok: s => s.v("world") === 0 && s.d("Distance") >= 29.5 && s.d("Distance") <= 30.5, how: { world: 0, air: 0, speed: 20, high: 0, angle: 24 } },
    { t: "Throw a ball farther than one kilometre.", hint: "On which world is gravity weakest and the air missing?", ok: s => s.d("Distance") > 1000 || /km/.test(s.txt("Distance")), how: { world: 1, air: 0, speed: 50, angle: 45 } },
    { t: "Beat the air: throw the table tennis ball more than 12 metres on Earth, with air.", hint: "Speed hardly helps. Try a lower angle and a higher place.", ok: s => s.v("world") === 0 && s.v("ball") === 2 && s.on("air") && s.d("Distance") > 12, how: { world: 0, ball: 2, air: 1, speed: 50, angle: 25, high: 20 } }] },
  "Physics/collisions": { badge: "Crash expert", tries: [["I lift three balls?", { mode: 0, lift: 3 }], ["a truck hits a bicycle?", { mode: 1, m1: 10, m2: 1 }], ["they stick together?", { mode: 1, bounce: 0 }]], goals: [
    { t: "Crash two carts so that the blue one stops completely.", hint: "Equal weights, a perfect bounce, and one cart at rest.", ok: s => s.tab("mode") === 1 && Math.abs(s.d("Blue")) < 0.01 && s.v("u1") > 0 && s.v("m1") !== 2, how: { mode: 1, m1: 5, m2: 5, u1: 2, u2: 0, bounce: 100 } },
    { t: "Turn all of the motion into heat: both carts must stand still after the crash.", hint: "They must have the same momentum in opposite directions, and stick together.", ok: s => s.tab("mode") === 1 && Math.abs(s.d("Blue")) < 0.01 && Math.abs(s.d("Orange")) < 0.01 && s.v("u1") > 0, how: { mode: 1, m1: 3, m2: 3, u1: 2, u2: -2, bounce: 0 } },
    { t: "Send the light cart away with more than 7 metres per second.", hint: "Hit a very light cart with a very heavy, fast one.", ok: s => s.tab("mode") === 1 && s.d("Orange") > 7, how: { mode: 1, m1: 10, m2: 1, u1: 4, u2: 0, bounce: 100 } }] },
  "Physics/pendulum-waves": { badge: "Conductor of the dance", tries: [["we were on the Moon?", { world: 1.62 }], ["there were 31 of them?", { count: 31 }], ["all strings were equal?", { same: 1 }]], goals: [
    { t: "Stop the dance when there are exactly two groups.", hint: "It happens in the middle of the dance, after 30 seconds.", ok: s => s.is("Two groups"), how: { time: 30 } },
    { t: "Find the moment with three groups.", hint: "One third or two thirds of the way.", ok: s => s.is("Three groups"), how: { time: 20 } },
    { t: "Kill the dance: make all pendulums swing alike.", hint: "The secret is the length of the strings.", ok: s => s.on("same"), how: { same: 1 } }] },
  "Physics/gyroscope": { badge: "Gravity juggler", tries: [["it did not spin?", { spin: 0, start: 0 }], ["it were very heavy?", { mass: 1 }], ["I just let go?", { start: 0, spin: 16, slow: 3 }]], goals: [
    { t: "Make it circle slowly: more than 10 seconds for one round.", hint: "The faster the wheel spins, the slower it circles.", ok: s => s.d("Rule for fast spin") > 10 && s.v("spin") > 0, how: { spin: 58 } },
    { t: "Let it fall.", hint: "What keeps it up? Take that away.", ok: s => s.v("spin") < 4, how: { spin: 0, again: 1 } },
    { t: "Make it dance in loops: push it the wrong way.", hint: "Look at the list “How you let go”.", ok: s => s.v("start") === -1 && s.v("spin") >= 12, how: { start: -1, spin: 20, slow: 2 } }] },
  "Physics/floating": { badge: "Shipbuilder", main: ["stuff", "liquid", "hollow"], tries: [["gold fell into mercury?", { stuff: 7, liquid: 4 }], ["I swam in the Dead Sea?", { stuff: 4, liquid: 2 }], ["ice fell into oil?", { stuff: 2, liquid: 3 }]], goals: [
    { t: "Build a ship: make iron float in fresh water.", hint: "Make it hollow, a lot.", ok: s => s.v("stuff") === 6 && s.v("liquid") === 0 && s.d("Under the surface") < 100, how: { stuff: 6, liquid: 0, hollow: 90 } },
    { t: "Make a solid piece of iron float.", hint: "You need a very heavy liquid.", ok: s => s.v("stuff") === 6 && s.v("hollow") === 0 && s.d("Under the surface") < 100, how: { stuff: 6, hollow: 0, liquid: 4 } },
    { t: "Make ice sink.", hint: "Ice floats in water because water is denser. Find a liquid that is lighter than ice, or almost.", ok: s => s.v("stuff") === 2 && s.v("hollow") === 0 && s.d("Under the surface") === 100, how: { stuff: 2, hollow: 0, liquid: 3 } }] },
  "Physics/doppler": { badge: "Sound barrier breaker", tries: [["it were an ambulance?", { speed: 0.08, pitch: 700 }], ["it flew at exactly the speed of sound?", { speed: 1 }], ["it stood still?", { speed: 0 }]], goals: [
    { t: "Break the sound barrier.", hint: "You have to be faster than your own sound.", ok: s => s.v("speed") > 1, how: { speed: 1.4 } },
    { t: "Make a sharp cone: 30 degrees or less.", hint: "The faster the jet, the narrower the cone.", ok: s => s.d("Angle of the cone") <= 30.6, how: { speed: 2 } },
    { t: "Raise the tone straight ahead by exactly one octave: from 440 to 880 hertz. Then find it for 300 hertz.", hint: "Half the speed of sound doubles the pitch in front.", ok: s => s.v("pitch") === 300 && Math.abs(s.d("Straight ahead") - 600) < 8, how: { pitch: 300, speed: 0.5 } }] },
  "Physics/lenses": { badge: "Optician", tries: [["I come very close?", { mode: 0, far: 6 }], ["the lens were thin in the middle?", { mode: 0, kind: -1 }], ["I were 65 years old?", { mode: 1, age: 65, look: 0 }]], goals: [
    { t: "Make the picture exactly twice as large as the candle, and upside down.", hint: "Put the candle at one and a half times the focal length.", ok: s => s.tab("mode") === 0 && Math.abs(s.d("Size") - 2) < 0.06 && /down/.test(s.txt("It stands")), how: { mode: 0, kind: 1, focal: 10, far: 15 } },
    { t: "Turn the lens into a magnifying glass.", hint: "Come closer than the focal point.", ok: s => s.is("Magnifying"), how: { mode: 0, kind: 1, focal: 10, far: 6 } },
    { t: "Help a short-sighted person to see far away.", hint: "Choose the eye, then find the right glasses. The number is below zero.", ok: s => s.tab("mode") === 1 && s.v("eye") === 1 && s.v("look") === 100 && s.is("Sharp"), how: { mode: 1, eye: 1, look: 100, age: 20, glasses: -3 } }] },
  "Physics/electric-motor": { badge: "Engineer", tries: [["I swap the battery?", { mode: 0, volt: -6 }], ["the ring were not split?", { mode: 0, split: 0 }], ["I turn it by hand?", { mode: 1, hand: 3 }]], goals: [
    { t: "Make the motor run backwards.", hint: "Turn the battery around: use a voltage below zero.", ok: s => s.tab("mode") === 0 && s.v("volt") < -2, how: { mode: 0, volt: -8 } },
    { t: "Break it: make a motor that only wobbles.", hint: "The split ring swaps the current at the right moment. Take it away.", ok: s => s.tab("mode") === 0 && !s.on("split"), how: { mode: 0, split: 0 } },
    { t: "Be a power station: turn the coil by hand at 4 turns a second or more.", hint: "Open “Generator”.", ok: s => s.tab("mode") === 1 && s.v("hand") >= 4, how: { mode: 1, hand: 4.5 } }] },
  "Physics/relativity": { badge: "Time traveller", tries: [["I fly at half the speed of light?", { mode: 0, speed: 0.5 }], ["I visit Vega?", { mode: 1, star: 2, speed: 0.95 }]], goals: [
    { t: "Make one hour on board last more than five hours on Earth.", hint: "You need almost the speed of light.", ok: s => s.d("Factor γ") > 5, how: { mode: 0, speed: 0.985 } },
    { t: "Come home at least 20 years younger than your twin.", hint: "Fly fast to a star that is far away.", ok: s => s.tab("mode") === 1 && s.d("Difference") >= 20, how: { mode: 1, star: 2, speed: 0.95 } },
    { t: "Shrink the rocket to half its length.", hint: "It happens at about 87% of the speed of light.", ok: s => s.tab("mode") === 0 && s.d("Length of the rocket") <= 50.5 && s.d("Length of the rocket") >= 48, how: { mode: 0, speed: 0.87 } }] },
  "Physics/seasons": { badge: "Keeper of the seasons", tries: [["the Earth stood straight?", { mode: 0, tilt: 0 }], ["I lived at the North Pole?", { mode: 0, lat: 90 }], ["I lived in Australia?", { mode: 0, lat: -34, day: 354 }]], goals: [
    { t: "Find a place and a day on which the Sun never sets.", hint: "Go far north in June.", ok: s => s.tab("mode") === 0 && /never sets/.test(s.txt("Daylight")), how: { mode: 0, day: 171, lat: 75 } },
    { t: "Make a world without seasons.", hint: "Which control makes summer and winter?", ok: s => s.tab("mode") === 0 && s.v("tilt") < 0.5, how: { mode: 0, tilt: 0 } },
    { t: "Celebrate Christmas in summer.", hint: "Late December is around day 358. Go to the southern half.", ok: s => s.tab("mode") === 0 && s.v("day") >= 350 && s.v("day") <= 362 && s.v("lat") <= -20 && s.v("tilt") > 10, how: { mode: 0, tilt: 23.4, day: 358, lat: -34 } }] },
  "Physics/rocket": { badge: "Mission commander", main: ["pay", "stages", "speed", "clock"], tries: [["it flew straight up?", { kick: 0, clock: 400 }], ["it had only one stage?", { stages: 1, clock: 300 }], ["it carried 40 tonnes?", { pay: 40, clock: 500 }]], goals: [
    { t: "Reach orbit with at least 15 tonnes on board.", hint: "Add payload, then let the time run to the end.", ok: s => s.v("pay") >= 15 && s.is("In orbit"), how: { stages: 2, kick: 9, ve: 3.4, pay: 18, clock: 600 } },
    { t: "Set the record: reach orbit with 24 tonnes or more.", hint: "With 24 you need every drop of fuel. A better engine helps: faster exhaust.", ok: s => s.v("pay") >= 24 && s.is("In orbit"), how: { stages: 2, kick: 9, ve: 3.6, pay: 26, clock: 640 } },
    { t: "Save the crew: find the moment in which the push is strongest, more than 4 g.", hint: "Shortly before the first stage is empty, at about two and a half minutes.", ok: s => s.d("Push on the crew") > 4, how: { stages: 2, pay: 10, clock: 150 } }] },
  "Physics/lightning": { badge: "Storm chaser", tries: [["there were no tower?", { mode: 0, tower: 0, strike: 1 }], ["the bolt were gigantic?", { mode: 0, amp: 200, strike: 1 }], ["I hid in a car?", { mode: 2, spot: 3, strike: 1 }]], goals: [
    { t: "Find both safe places.", hint: "One of them has wheels. Start with that one.", ok: s => s.tab("mode") === 2 && s.v("spot") === 4, how: { mode: 2, spot: 4 } },
    { t: "Set the storm so that the thunder needs about 9 seconds.", hint: "Sound needs three seconds for one kilometre.", ok: s => s.tab("mode") === 1 && s.v("dist") >= 2.9 && s.v("dist") <= 3.2, how: { mode: 1, dist: 3 } },
    { t: "Protect the houses: build a tower of 100 metres and count 100 bolts.", hint: "Make the tower tall, then press “Count 100 bolts”.", ok: s => s.tab("mode") === 0 && s.v("tower") >= 100 && s.is("100 bolts"), how: { mode: 0, tower: 110, many: 1 } }] },
  "Physics/tsunami": { badge: "Coast guard", main: ["high", "lead", "speed"], tries: [["the wave were three metres high?", { high: 3 }], ["the crest came first?", { lead: 0 }], ["the sea were 6 km deep?", { deep: 6000 }]], goals: [
    { t: "Make a wave that is faster than 800 kilometres per hour.", hint: "The deeper the sea, the faster the wave.", ok: s => Math.sqrt(9.81 * s.v("deep")) * 3.6 > 800, how: { deep: 5800 } },
    { t: "Slow it down: below 400 kilometres per hour in the open sea.", hint: "You need shallower water.", ok: s => Math.sqrt(9.81 * s.v("deep")) * 3.6 < 400, how: { deep: 1200 } },
    { t: "Find out what the most dangerous tsunami does: one without a warning from the sea.", hint: "What arrives first at the beach?", ok: s => s.v("lead") === 0, how: { lead: 0 } }] },
  "Physics/earthquakes": { badge: "Earthquake engineer", main: ["mag", "dist", "iso", "when", "pw", "sw"], tries: [["the ground were soft?", { mode: 0, soil: 1, mag: 8.2, dist: 150 }], ["it were magnitude 9?", { mode: 0, mag: 9, dist: 60 }], ["I look inside the Earth?", { mode: 1 }]], goals: [
    { t: "Protect the city from a strong quake: magnitude 7.5 or more, 20 km away or less.", hint: "Put the houses on something soft.", ok: s => s.tab("mode") === 0 && s.v("mag") >= 7.5 && s.v("dist") <= 20 && s.on("iso"), how: { mode: 0, mag: 7.5, dist: 15, iso: 1 } },
    { t: "Give the people a long warning: more than 20 seconds between the two waves.", hint: "How far away must the quake be? Divide by eight.", ok: s => s.tab("mode") === 0 && s.d("From P to S") > 20, how: { mode: 0, dist: 200 } },
    { t: "See the S waves stop at the core.", hint: "Look inside the Earth, about 15 minutes after the quake.", ok: s => s.tab("mode") === 1 && s.on("sw") && s.v("when") >= 13 && s.v("when") < 24, how: { mode: 1, sw: 1, when: 16 } }] },
  "Physics/star-life": { badge: "Star keeper", tries: [["it were 30 times as heavy?", { mass: 1.48, age: 35 }], ["the Sun got old?", { mass: 0, age: 76 }], ["I visit Betelgeuse?", { star: "1.22,68" }]], goals: [
    { t: "Make a black hole.", hint: "You need a star with more than about 22 times the mass of the Sun, and you have to wait until its end.", ok: s => s.is("black hole"), how: { mass: 1.5, age: 97 } },
    { t: "Find a star that lives for more than a trillion years.", hint: "Small stars burn slowly.", ok: s => /trillion/.test(s.txt("Its calm time lasts")), how: { mass: -0.9, age: 35 } },
    { t: "See a white dwarf.", hint: "Take a star like the Sun and go to the very end.", ok: s => s.is("white dwarf"), how: { mass: 0, age: 98 } }] },

  /* ---------- Chemistry ---------- */
  "Chemistry/atomic-orbitals": { badge: "Electron spotter", main: ["n", "l", "m"], tries: [["I cut it open?", { cut: 1 }], ["I see single measurements?", { style: 2 }], ["I go to the smallest one?", { n: 1 }]], goals: [
    { t: "Find a ball-shaped orbital with exactly two hidden spheres.", hint: "Balls are called s. The number of hidden spheres is n minus 1.", ok: s => s.v("l") === 0 && s.d("Hidden spheres") === 2, how: { n: 3, l: 0 } },
    { t: "Find the electron that sits closest to the nucleus on average.", hint: "The lowest energy is the closest.", ok: s => s.v("n") === 1, how: { n: 1 } },
    { t: "Show an orbital with three flat or cone-shaped gaps.", hint: "They are called f and need n = 4 or more.", ok: s => s.d("Planes and cones") === 3, how: { n: 4, l: 3 } }] },
  "Chemistry/molecules": { badge: "Molecule builder", tries: [["I see benzene?", { mol: 10 }], ["I see methane?", { mol: 2 }]], goals: [
    { t: "Find a molecule that is perfectly flat and has angles of 120 degrees.", hint: "Boron or carbon in a ring.", ok: s => /120/.test(s.txt("Bond angle")), how: { mol: 4 } },
    { t: "Find a molecule in which all atoms lie on one line.", hint: "You breathe it out.", ok: s => /180/.test(s.txt("Bond angle")), how: { mol: 3 } },
    { t: "Find the molecule with six neighbours around the middle.", hint: "Sulfur can do it.", ok: s => s.v("mol") === 6, how: { mol: 6 } }] },
  "Chemistry/reactions": { badge: "Reaction starter", main: ["temp", "wall", "cat"], tries: [["it were very hot?", { temp: 900 }], ["there were a catalyst?", { cat: 1 }], ["it were ice cold?", { temp: 200 }]], goals: [
    { t: "Make more than 25% of the crashes react.", hint: "Hot molecules crash harder. A lower wall helps, too.", ok: s => s.d("Formula predicts") > 25, how: { temp: 800, wall: 6 } },
    { t: "Use a catalyst.", hint: "It opens an easier way over the hill.", ok: s => s.on("cat"), how: { cat: 1 } },
    { t: "Stop the reaction almost completely: less than 0.1% of the crashes react.", hint: "Cold and with a high wall. This is why food keeps longer in the fridge.", ok: s => /under/.test(s.txt("Formula predicts")), how: { temp: 250, wall: 20, cat: 0 } }] },
  "Chemistry/states-of-matter": { badge: "Melter of argon", tries: [["the atoms did not attract each other?", { pull: 0 }], ["it were as hot as an oven?", { temp: 400 }]], goals: [
    { t: "Boil it: heat the atoms above 150 kelvin.", hint: "Move the temperature up and watch the atoms fly apart.", ok: s => s.v("temp") >= 150, how: { temp: 180 } },
    { t: "Take away the attraction between the atoms. Can there be a liquid now?", hint: "Set the attraction to zero.", ok: s => s.v("pull") === 0, how: { pull: 0 } }] },
  "Chemistry/crystal-lattices": { badge: "Crystal architect", tries: [["I see diamond?", { lattice: 6 }], ["the atoms touched?", { size: 1 }]], goals: [
    { t: "Find a crystal in which each atom has 12 neighbours.", hint: "It is the densest way to stack balls, as with oranges in a shop.", ok: s => s.d("Coordination number") === 12, how: { lattice: 2 } },
    { t: "Find the emptiest crystal: only about a third of the space is filled.", hint: "It is also the hardest.", ok: s => s.d("Packing efficiency") < 40, how: { lattice: 6 } },
    { t: "Look at the salt from your kitchen, with atoms in full size.", hint: "Rock salt, and move the size to the right end.", ok: s => s.v("lattice") === 4 && s.v("size") >= 0.95, how: { lattice: 4, size: 1 } }] },
  "Chemistry/bonding": { badge: "Bond maker", tries: [["I hit the metal?", { mode: 1, solid: 1, push: 100 }], ["two oxygen atoms meet?", { mode: 0, pair: 5, gap: 0 }]], goals: [
    { t: "Find the strongest bond of all seven pairs.", hint: "Its atoms share three pairs of electrons.", ok: s => s.d("Energy to break it") > 900, how: { mode: 0, pair: 6, gap: 0 } },
    { t: "Smash the salt crystal.", hint: "Open the hammer test and push all the way.", ok: s => s.tab("mode") === 1 && s.v("solid") === 0 && s.v("push") >= 95, how: { mode: 1, solid: 0, push: 100 } },
    { t: "Find a pair that shares unfairly.", hint: "One pulls more strongly than the other, but not enough to steal the electron.", ok: s => s.is("Polar"), how: { mode: 0, pair: 2, gap: 0 } }] },
  "Chemistry/acids-bases": { badge: "pH detective", main: ["ph", "thing", "drops", "acid"], tries: [["I test lemon juice?", { mode: 0, thing: 2.3 }], ["I use litmus?", { dye: 3 }], ["I test drain cleaner?", { mode: 0, thing: 13.5 }]], goals: [
    { t: "Neutralise the acid exactly: reach pH 7.", hint: "Open the titration and use the strong acid. Go drop by drop near 25 ml.", ok: s => s.tab("mode") === 1 && Math.abs(s.d("pH") - 7) < 0.05, how: { mode: 1, acid: 0, drops: 25 } },
    { t: "Find something 1,000 times more acidic than water.", hint: "Each step on the scale is a factor of ten. Three steps below 7.", ok: s => s.tab("mode") === 0 && Math.abs(s.v("ph") - 4) < 0.05, how: { mode: 0, ph: 4 } },
    { t: "Colour the cabbage juice yellow.", hint: "It turns yellow in very strong bases.", ok: s => s.tab("mode") === 0 && s.v("ph") >= 12.5 && s.v("dye") === 0, how: { mode: 0, dye: 0, ph: 13.5 } }] },
  "Chemistry/battery": { badge: "Power maker", tries: [["both were copper?", { left: 4, right: 4 }], ["I use it up?", { used: 100 }], ["I take the bridge away?", { bridge: 0 }]], goals: [
    { t: "Build a battery with more than 3 volts.", hint: "Take the metal that gives electrons most easily and the one that wants them most.", ok: s => s.d("Fresh cell") > 3, how: { left: 0, right: 5 } },
    { t: "Build one that gives nothing at all.", hint: "What if both sides are the same?", ok: s => s.d("Fresh cell") === 0, how: { left: 4, right: 4 } },
    { t: "Switch the lamp off without cutting the wire.", hint: "The circle has a second half, through the liquids.", ok: s => s.on("wire") && !s.on("bridge"), how: { wire: 1, bridge: 0 } }] },
  "Chemistry/dissolving": { badge: "Kitchen chemist", tries: [["it were sugar?", { mode: 1, stuff: 1, grams: 100 }], ["the water were hot?", { mode: 0, warm: 95, again: 1 }], ["the lemonade got warm?", { mode: 1, stuff: 4, grams: 60, heat: 60 }]], goals: [
    { t: "Make a full solution: salt that stays at the bottom.", hint: "Put in more than 36 grams.", ok: s => s.tab("mode") === 1 && s.v("stuff") === 0 && s.is("Full"), how: { mode: 1, stuff: 0, grams: 60, heat: 20 } },
    { t: "Dissolve 100 grams of potassium nitrate completely.", hint: "It needs hot water.", ok: s => s.tab("mode") === 1 && s.v("stuff") === 2 && s.v("grams") >= 100 && s.is("All of it"), how: { mode: 1, stuff: 2, grams: 100, heat: 70 } },
    { t: "Keep the fizz in your lemonade: dissolve at least 0.3 grams of the gas.", hint: "Gases like it cold.", ok: s => s.tab("mode") === 1 && s.v("stuff") === 4 && s.d("Dissolved") >= 0.3, how: { mode: 1, stuff: 4, grams: 60, heat: 1 } }] },
  "Chemistry/gas-laws": { badge: "Pressure pilot", main: ["hold", "vol", "press", "temp"], tries: [["it were nearly absolute zero?", { temp: 50 }], ["it were helium?", { gas: 4.003 }], ["I squeeze it?", { hold: 0, vol: 6 }]], goals: [
    { t: "Reach 4 atmospheres of pressure.", hint: "Squeeze it to a quarter, or squeeze and heat it.", ok: s => s.d("Pressure (law)") >= 3.95 && s.d("Pressure (law)") <= 4.3, how: { hold: 0, count: 200, temp: 293, vol: 6 } },
    { t: "Make the molecules fly faster than 1,000 metres per second on average.", hint: "Light molecules are faster. Hot ones, too.", ok: s => s.d("Average speed") > 1000, how: { gas: 4.003 } },
    { t: "Let the piston move freely, and make the gas take twice as much room.", hint: "Hold the pressure and double the temperature: 586 kelvin.", ok: s => s.v("hold") === 1 && s.d("Volume") >= 47, how: { hold: 1, press: 1, count: 200, temp: 590 } }] },
  "Chemistry/water-ice": { badge: "Ice master", tries: [["it were a hot summer day?", { temp: 35 }], ["it were minus 30?", { temp: -30 }]], goals: [
    { t: "Find the temperature at which water is heaviest.", hint: "It is not zero. Try a few degrees above.", ok: s => s.v("temp") === 4, how: { temp: 4 } },
    { t: "Show the six-sided holes in the ice.", hint: "It must be frozen. Then look for a tick box.", ok: s => s.v("temp") < 0 && s.on("rings"), how: { temp: -10, rings: 1 } }] },
  "Chemistry/carbon": { badge: "Diamond finder", tries: [["I pull the pencil apart?", { form: 1, slide: 100 }], ["I see a football?", { form: 4 }]], goals: [
    { t: "Write with a pencil: slide the layers of graphite.", hint: "Choose graphite and push the layers.", ok: s => s.v("form") === 1 && s.v("slide") >= 60, how: { form: 1, slide: 90 } },
    { t: "Roll a very thin tube.", hint: "Choose the nanotube and make both numbers small.", ok: s => s.v("form") === 3 && s.v("n") <= 5 && s.v("m") <= 2, how: { form: 3, n: 5, m: 0 } },
    { t: "Find the molecule that looks like a football.", hint: "It has 60 atoms.", ok: s => s.v("form") === 4, how: { form: 4 } }] },
  "Chemistry/polymers": { badge: "Plastic tamer", tries: [["it were a tyre?", { mode: 1, cross: 1, pull: 80 }], ["it were very cold?", { mode: 1, cross: 1, warm: -100, pull: 80 }]], goals: [
    { t: "Build the longest chain.", hint: "Move the slider for the links to the end.", ok: s => s.tab("mode") === 0 && s.v("links") >= 13.9, how: { mode: 0, links: 14 } },
    { t: "Stretch rubber to its limit.", hint: "Take a few bridges and pull.", ok: s => s.tab("mode") === 1 && s.v("cross") === 1 && s.v("pull") >= 95, how: { mode: 1, cross: 1, pull: 100 } },
    { t: "Find the material that hardly stretches at all.", hint: "Very many bridges. Pull fully.", ok: s => s.tab("mode") === 1 && s.v("cross") === 2 && s.v("pull") >= 95, how: { mode: 1, cross: 2, pull: 100 } }] },
  "Chemistry/soap": { badge: "Bubble artist", tries: [["there were hardly any soap?", { mode: 0, much: 25 }], ["the bubble got very thin?", { mode: 2, thick: 40, drain: 0 }]], goals: [
    { t: "Find the point at which the first ball of soap (a micelle) forms.", hint: "The surface has room for 60, and the water for 18 more.", ok: s => s.tab("mode") === 0 && s.d("Micelles") === 1 && s.v("much") <= 85, how: { mode: 0, much: 80 } },
    { t: "Wash the grease away completely.", hint: "Open “Washing” and keep going.", ok: s => s.tab("mode") === 1 && s.v("wash") >= 98, how: { mode: 1, wash: 100 } },
    { t: "Make a bubble so thin that it turns black.", hint: "Below about 30 nanometres, just before it bursts.", ok: s => s.tab("mode") === 2 && s.v("thick") <= 30, how: { mode: 2, thick: 15 } }] },
  "Chemistry/radioactivity": { badge: "Atom detective", tries: [["it were uranium?", { mode: 0, iso: 3 }], ["I pull all rods out?", { mode: 1, rods: 0, size: 100, fire: 1 }]], goals: [
    { t: "Date a bone that has one eighth of its carbon-14 left.", hint: "One eighth is half of a half of a half.", ok: s => s.tab("mode") === 0 && s.v("iso") === 0 && Math.abs(s.v("time") - 3) < 0.04, how: { mode: 0, iso: 0, time: 3 } },
    { t: "Run a power station: keep the chain reaction steady, close to 1.", hint: "A large ball needs rods. A small one, about 45, does not.", ok: s => s.tab("mode") === 1 && s.d("New splits per split") >= 0.97 && s.d("New splits per split") <= 1.03, how: { mode: 1, rods: 0, size: 45 } },
    { t: "Stop a large ball of uranium with the control rods.", hint: "Size 90 or more, and push the rods in until the number is below 0.9.", ok: s => s.tab("mode") === 1 && s.v("size") >= 90 && s.d("New splits per split") < 0.9, how: { mode: 1, size: 90, rods: 100 } }] },
  "Chemistry/fire": { badge: "Fire fighter", tries: [["I pour water on oil?", { mode: 1, what: 0, tool: 0, use: 1 }], ["the candle were in space?", { mode: 0, place: 1 }], ["the glass were huge?", { mode: 0, place: 0, jar: 5 }]], goals: [
    { t: "The oil is burning! Put it out safely.", hint: "Take away the oxygen. Not with water!", ok: s => s.tab("mode") === 1 && s.v("what") === 0 && s.v("tool") === 1 && s.is("Out"), how: { mode: 1, what: 0, tool: 1, use: 1 } },
    { t: "Put out the burning power strip without a shock.", hint: "Water conducts electricity. What else do you have?", ok: s => s.tab("mode") === 1 && s.v("what") === 2 && s.v("tool") > 0 && s.is("Out"), how: { mode: 1, what: 2, tool: 2, use: 1 } },
    { t: "Make a candle last for at least 45 seconds under a glass.", hint: "It needs more air.", ok: s => s.tab("mode") === 0 && s.d("Lasts under this glass") >= 45, how: { mode: 0, place: 0, jar: 4.5 } }] },
  "Chemistry/fireworks": { badge: "Fireworks designer", tries: [["I launch a heart?", { mode: 0, metal: 0, shape: 3 }], ["I launch everything?", { mode: 0, finale: 1 }], ["I launch a willow?", { mode: 0, metal: 7, shape: 1, size: 250 }]], goals: [
    { t: "Launch a green ring.", hint: "Barium makes green.", ok: s => s.tab("mode") === 0 && s.v("metal") === 3 && s.v("shape") === 2, how: { mode: 0, metal: 3, shape: 2 } },
    { t: "Mix purple.", hint: "Red and blue together.", ok: s => s.v("metal") === 5, how: { metal: 5 } },
    { t: "Find the metal in table salt with the flame test: it glows at 589 nanometres.", hint: "Table salt is sodium chloride.", ok: s => s.tab("mode") === 1 && Math.abs(s.d("Strongest colour") - 589) < 2, how: { mode: 1, metal: 2 } }] },
  "Chemistry/greenhouse": { badge: "Climate scientist", tries: [["we go back to the ice age?", { mode: 0, none: 0, co2: 185 }], ["there were no greenhouse gases?", { mode: 0, none: 1 }], ["I test oxygen?", { mode: 1, gas: 1 }]], goals: [
    { t: "Keep the warming below 2 degrees in the long run, but above 1.8.", hint: "You have to stop not far from today's value.", ok: s => s.tab("mode") === 0 && !s.on("none") && s.v("co2") > 426 && s.d("Compared with 1850") >= 1.8 && s.d("Compared with 1850") <= 2, how: { mode: 0, none: 0, co2: 440 } },
    { t: "Make methane swing: find its band at 7.7 micrometres.", hint: "Choose methane and move the wavelength into a coloured band.", ok: s => s.tab("mode") === 1 && s.v("gas") === 4 && s.is("catches"), how: { mode: 1, gas: 4, wave: 0.885 } },
    { t: "Show that nitrogen lets all heat rays pass.", hint: "Choose nitrogen, and use infrared light.", ok: s => s.tab("mode") === 1 && s.v("gas") === 0 && s.v("wave") > 0, how: { mode: 1, gas: 0, wave: 1 } }] },
  "Chemistry/snowflakes": { badge: "Snow maker", tries: [["it fell through a cloud?", { fall: 1 }], ["it were very cold?", { temp: -28 }], ["the air were dry?", { temp: -15, wet: 10 }]], goals: [
    { t: "Grow needles.", hint: "Moist air at about −5 °C.", ok: s => s.is("Needles"), how: { temp: -5, wet: 85 } },
    { t: "Grow a simple six-sided plate.", hint: "Dry air.", ok: s => s.is("plate") && !s.is("Star"), how: { temp: -12, wet: 10 } },
    { t: "Grow the richest star: a fern star.", hint: "As moist as possible, at −15 °C.", ok: s => s.is("Fern"), how: { temp: -15, wet: 97 } }] },

  /* ---------- Biology ---------- */
  "Biology/dna": { badge: "Gene reader", main: ["gene", "open", "letters"], tries: [["one letter changes?", { gene: 2 }], ["I open it?", { open: 0.7 }], ["I unwind it?", { twist: 0 }]], goals: [
    { t: "Unzip the double helix completely.", hint: "Move the zip to the right end.", ok: s => s.v("open") >= 0.98, how: { open: 1 } },
    { t: "Find the tiny change that causes sickle-cell disease.", hint: "Look into the list of genes.", ok: s => s.v("gene") === 2, how: { gene: 2 } },
    { t: "Write your own DNA with only G and C.", hint: "Choose “Your own” and type.", ok: s => s.d("G–C pairs") === 100, how: { gene: 4, letters: "GGCCGCGGC" } }] },
  "Biology/blood-oxygen": { badge: "Life saver", main: ["place", "high", "co", "po2", "acid"], tries: [["I stood on Mount Everest?", { mode: 0, place: 0, high: 8800, co: 0 }], ["my muscle were running?", { mode: 0, place: 2 }], ["the heater were broken?", { mode: 0, place: 0, co: 400 }]], goals: [
    { t: "Climb until only half of the seats carry oxygen.", hint: "It happens near the top of the highest mountains.", ok: s => s.tab("mode") === 0 && s.v("co") === 0 && s.v("place") === 0 && s.d("Seats with oxygen") <= 51 && s.d("Seats with oxygen") >= 45, how: { mode: 0, place: 0, co: 0, high: 8400 } },
    { t: "Trick the finger clip: more than 30% blocked, but it still shows over 95%.", hint: "A gas without smell from a broken heater.", ok: s => s.tab("mode") === 0 && s.d("Seats blocked by CO") > 30 && s.d("A finger clip would show") > 95, how: { mode: 0, place: 0, high: 0, co: 400 } },
    { t: "Fill exactly half of the seats of one haemoglobin.", hint: "Try a pressure below 30.", ok: s => s.tab("mode") === 1 && Math.abs(s.d("Seats taken on average") - 50) <= 1, how: { mode: 1, acid: 0, po2: 27 } }] },

  "Biology/cell": { badge: "Cell explorer", main: ["kind", "part", "names"], tries: [["I were a plant?", { mode: 0, kind: 1, part: -1 }], ["I saw all the names?", { mode: 0, names: 1 }], ["the traffic stopped?", { busy: 0 }]], goals: [
    { t: "Find the power station of the cell.", hint: "It looks like an orange bean with folds inside.", ok: s => s.tab("mode") === 0 && s.is("mitochondrion"), how: { mode: 0, kind: 0, part: 2 } },
    { t: "Find the part that turns sunlight into sugar.", hint: "Animals do not have it. Change the cell first.", ok: s => s.tab("mode") === 0 && s.is("chloroplast"), how: { mode: 0, kind: 1, part: 9 } },
    { t: "Play “Find it!” until the last question.", hint: "Read what the part does, then click on it. Try to find all of them at the first try.", ok: s => s.tab("mode") === 1 && s.txt("Question") === "–", how: { kind: 0, mode: 1, skip: 10 } }] },
  "Biology/heart": { badge: "Life saver", main: ["rate", "open", "slow", "lead", "loud"], tries: [["I were asleep?", { mode: 0, rate: 48 }], ["I ran as fast as I can?", { mode: 0, rate: 185 }], ["I looked inside?", { mode: 0, open: 1, slow: 3 }]], goals: [
    { t: "Make the heart pump more than 15 litres a minute.", hint: "All your blood, three times a minute. Move the beats up.", ok: s => s.tab("mode") === 0 && s.d("Blood per minute") > 15, how: { mode: 0, rate: 165 } },
    { t: "Look inside and watch the valves in slow motion.", hint: "Open the heart and make time at least 4 times slower.", ok: s => s.tab("mode") === 0 && s.on("open") && s.v("slow") >= 4, how: { mode: 0, open: 1, slow: 5 } },
    { t: "Save a life: 10 pushes in a row in the right rhythm.", hint: "Push each time the ring starts to shrink, about twice a second. The P key works, too.", hands: true, ok: s => s.tab("mode") === 1 && s.d("Good ones in a row") >= 10, how: { mode: 1, lead: 1 } }] },
  "Biology/neuron": { badge: "Quick thinker", main: ["push", "fire", "myelin", "thick"], tries: [["it were only a feather?", { mode: 0, push: 8 }], ["the cable had no sleeves?", { mode: 0, push: 60, myelin: 0 }], ["the cable were very thick?", { mode: 0, push: 60, myelin: 1, thick: 20 }]], goals: [
    { t: "Find a gentle touch that is just strong enough.", hint: "Go down until nothing happens, then a tiny step up.", ok: s => s.tab("mode") === 0 && s.is("It fires") && s.v("push") <= 24, how: { mode: 0, push: 23 } },
    { t: "Send a signal at more than 100 metres per second.", hint: "Sleeves on, and a thick cable.", ok: s => s.tab("mode") === 0 && s.d("Speed of the signal") > 100, how: { mode: 0, push: 60, myelin: 1, thick: 18 } },
    { t: "Test your nerves three times, with an average under 400 ms.", hint: "Look at the cell, not at your finger. Do not tap before it is green.", hands: true, ok: s => s.tab("mode") === 1 && /of ([3-9]|\d\d) tries/.test(s.txt("Average")) && s.d("Average") < 400, how: { mode: 1 } }] },
  "Biology/evolution": { badge: "Hungry bird", main: ["place", "mut"], tries: [["they lived in snow?", { place: 3, ten: 1 }], ["children were exact copies?", { mut: 0, again: 1, ten: 1 }], ["the bird were nearly blind?", { eye: 5, again: 1, ten: 1 }]], goals: [
    { t: "Be the bird: catch 15 beetles yourself.", hint: "Click the ones you see best. You can also use the button.", ok: s => s.d("Caught by you") >= 15, how: { peck: 15 } },
    { t: "Hide them well: more than 75% on the snow.", hint: "Change where they live and let some generations pass.", ok: s => s.v("place") === 3 && s.d("How well they are hidden") > 75, how: { place: 3, mut: 60, eye: 100, ten: 2 } },
    { t: "Take away all differences between parents and children. Are they well hidden after 10 generations?", hint: "Move the slider to “none”, start again and wait. Compare it with before.", ok: s => s.v("mut") === 0 && s.d("Generation") >= 10, how: { mut: 0, again: 1, ten: 1 } }] },
  "Biology/leaf": { badge: "Green thumb", main: ["light", "water", "air", "temp"], tries: [["it were night?", { light: 0 }], ["it had not rained for weeks?", { water: 4, light: 80 }], ["it were 45 degrees?", { temp: 45, light: 80, water: 80 }]], goals: [
    { t: "Make the leaf close its mouths, although the Sun is shining.", hint: "What would you save on a hot, dry day?", ok: s => s.v("light") >= 40 && /closed/.test(s.txt("Its mouths are")), how: { light: 70, water: 4 } },
    { t: "Build a better day than any in nature: more than 130% of a good summer day.", hint: "A greenhouse can do it. What holds the plant back? Change exactly that.", ok: s => s.d("Compared with a good summer day") > 130, how: { light: 100, water: 100, air: 1000, temp: 25 } },
    { t: "Give it light, but so little that it still loses sugar.", hint: "This is why plants die in the back of a room.", ok: s => s.v("light") > 0 && s.v("water") > 50 && s.v("temp") > 10 && s.v("temp") < 35 && /none/.test(s.txt("Sugar it gains")), how: { light: 1, water: 80, temp: 25 } }] },

  /* ---------- Math ---------- */
  "Math/fractals": { badge: "Infinity diver", main: ["place", "colour", "cr", "ci", "power"], tries: [["I dive?", { kind: 0, dive: 1 }], ["I see it in 3D?", { kind: 2 }], ["I change the colours?", { colour: 3 }]], goals: [
    { t: "Visit the Seahorse valley.", hint: "It is in the list of places.", ok: s => s.tab("kind") === 0 && s.v("place") === 1, how: { kind: 0, place: 1 } },
    { t: "Make a Julia set out of the simplest number: 0 and 0.", hint: "Both sliders to zero. Which shape do you get?", ok: s => s.tab("kind") === 1 && Math.abs(s.v("cr")) < 0.02 && Math.abs(s.v("ci")) < 0.02, how: { kind: 1, cr: 0, ci: 0 } },
    { t: "Turn the 3D bulb into a simpler shape with power 3 or less.", hint: "Open the 3D bulb.", ok: s => s.tab("kind") === 2 && s.v("power") <= 3, how: { kind: 2, power: 3 } }] },
  "Math/probability": { badge: "Master of chance", tries: [["the board were unfair?", { chance: 0.8, empty: 1, lots: 1 }], ["there were only one row?", { rows: 1, empty: 1, lots: 1 }]], goals: [
    { t: "Build an unfair board on which most balls go far to the right.", hint: "Raise the chance above 0.75.", ok: s => s.v("chance") >= 0.75, how: { chance: 0.85 } },
    { t: "Make a coin toss: a board with only one row.", hint: "One row of pins, left or right.", ok: s => s.v("rows") === 1, how: { rows: 1 } }] },
  "Math/calculus": { badge: "Slope rider", tries: [["I spin it into a vase?", { mode: 2, func: 2 }], ["I use 100 strips?", { mode: 1, strips: 100 }], ["it grew exponentially?", { mode: 0, func: 4 }]], goals: [
    { t: "Find the top of the hill: the place where the slope is zero.", hint: "Use the first curve and move along it.", ok: s => s.tab("mode") === 0 && s.v("func") === 0 && Math.abs(s.d("Exact slope")) < 0.03, how: { mode: 0, func: 0, at: 2 } },
    { t: "Measure an area with at least 60 strips.", hint: "Open “Area”. More strips, less error.", ok: s => s.tab("mode") === 1 && s.v("strips") >= 60, how: { mode: 1, strips: 80 } },
    { t: "Spin a wave into a vase.", hint: "Open “Volume” and choose the wave.", ok: s => s.tab("mode") === 2 && s.v("func") === 2, how: { mode: 2, func: 2, spin: 360 } }] },
  "Math/fourth-dimension": { badge: "Citizen of 4D", tries: [["I turn it in 4D?", { xw: 0.5 }], ["I slice it?", { mode: 1, w: 0.4 }], ["it had 600 cells?", { shape: 5 }]], goals: [
    { t: "Find the shape with 120 cells.", hint: "It is made of dodecahedra.", ok: s => s.v("shape") === 4, how: { shape: 4 } },
    { t: "Push the tesseract through our world until it is almost gone.", hint: "Open “Slice” and move w towards one end.", ok: s => s.tab("mode") === 1 && Math.abs(s.v("w")) > 0.45, how: { mode: 1, shape: 1, w: 0.6 } },
    { t: "Turn it in a direction that does not exist in our space.", hint: "Use one of the 4D turns.", ok: s => Math.abs(s.v("xw")) >= 0.3 || Math.abs(s.v("zw")) >= 0.3, how: { xw: 0.5 } }] },
  "Math/platonic-solids": { badge: "Geometer", tries: [["it exploded?", { explode: 1 }], ["I see its partner?", { dual: 1 }]], goals: [
    { t: "Find the solid with 12 faces.", hint: "Its faces have five corners.", ok: s => s.d("Faces") === 12, how: { tabs: 3 } },
    { t: "Show the partner that hides inside a cube.", hint: "Choose the cube and show its dual.", ok: s => s.tab("tabs") === 1 && s.on("dual"), how: { tabs: 1, dual: 1 } },
    { t: "Blow up the solid with the most faces.", hint: "Twenty triangles. Then pull them apart.", ok: s => s.tab("tabs") === 4 && s.v("explode") >= 0.7, how: { tabs: 4, explode: 1 } }] },
  "Math/parametric-surfaces": { badge: "Topologist", tries: [["an ant walked on it?", { walk: 1 }], ["I see the curvature?", { colour: "curvature" }]], goals: [
    { t: "Find a surface with only one side that has no edge.", hint: "A bottle that cannot hold water.", ok: s => s.v("surface") === 4, how: { surface: 4 } },
    { t: "Find a surface with the Euler number 2.", hint: "The simplest closed surface.", ok: s => s.d("Euler characteristic") === 2, how: { surface: 0 } }] },
  "Math/pythagoras": { badge: "Proof finder", tries: [["both sides were equal?", { mode: 0, a: 5, b: 5 }], ["I pour the water?", { mode: 0, pour: 100 }]], goals: [
    { t: "Find another triangle with three whole sides, not 3, 4, 5.", hint: "Double all sides of the first one.", ok: s => s.tab("mode") === 0 && s.d("c") % 1 === 0 && s.v("a") % 1 === 0 && s.v("b") % 1 === 0 && !(s.v("a") === 3 && s.v("b") === 4) && !(s.v("a") === 4 && s.v("b") === 3), how: { mode: 0, a: 6, b: 8 } },
    { t: "Pour the big square into the two small ones.", hint: "Move the slider to the end. Not a drop is left.", ok: s => s.tab("mode") === 0 && s.v("pour") >= 99, how: { mode: 0, pour: 100 } },
    { t: "Find a box whose longest line is exactly 7 long.", hint: "Try 2, 3 and 6.", ok: s => s.tab("mode") === 2 && /= 7\.000/.test(s.txt("Longest line")), how: { mode: 2, a: 2, b: 3, h: 6 } }] },
  "Math/trigonometry": { badge: "Wave reader", tries: [["I look from the front?", { front: 1 }], ["I see the tangent?", { tan: 1 }]], goals: [
    { t: "Find an angle at which sine and cosine are exactly equal.", hint: "Half of a right angle.", ok: s => s.v("angle") % 180 === 45, how: { angle: 45 } },
    { t: "Make the sine as small as it can get.", hint: "The point must be at the very bottom.", ok: s => s.d("sin") <= -0.999, how: { angle: 270 } },
    { t: "Find an angle at which the tangent has no value.", hint: "The cosine must be zero.", ok: s => /no value/.test(s.txt("tan")), how: { angle: 90 } }] },
  "Math/vectors": { badge: "Arrow master", tries: [["they pointed against each other?", { mode: 1, ax: 2, ay: 0, az: 0, bx: -2, by: 0, bz: 0 }], ["I multiply them?", { mode: 2 }]], goals: [
    { t: "Make a right angle: the dot product must be zero.", hint: "Open “Dot” and change one number of b.", ok: s => s.tab("mode") === 1 && Math.abs(s.d("a · b")) < 0.005 && Math.hypot(s.v("bx"), s.v("by"), s.v("bz")) > 0.3, how: { mode: 1, ax: 2, ay: 0.5, az: 1, bx: -1, by: 1, bz: 1.5 } },
    { t: "Cancel two arrows: their sum must be nothing.", hint: "Make b the exact opposite of a.", ok: s => s.tab("mode") === 0 && s.d("Length of the sum") < 0.05, how: { mode: 0, ax: 2, ay: 0.5, az: 1, bx: -2, by: -0.5, bz: -1 } },
    { t: "Build a sum longer than 7.", hint: "Make both arrows long and let them point the same way.", ok: s => s.tab("mode") === 0 && s.d("Length of the sum") > 7, how: { mode: 0, ax: 3, ay: 3, az: 3, bx: 3, by: 3, bz: 3 } }] },
  "Math/matrices": { badge: "Space bender", tries: [["I mirror it?", { what: 4 }], ["I do it six times?", { times: 6 }], ["I flatten it?", { what: 5 }]], goals: [
    { t: "Destroy the volume: find a matrix that cannot be undone.", hint: "Squash the cube flat.", ok: s => /no/.test(s.txt("Can be undone")), how: { what: 5 } },
    { t: "Turn space inside out: get a determinant of −1.", hint: "Look into a mirror.", ok: s => s.d("Determinant") === -1, how: { what: 4 } },
    { t: "Build your own matrix that doubles every length.", hint: "Choose “My own numbers” and write 2, 2, 2 on the diagonal.", ok: s => Math.abs(s.d("Determinant") - 8) < 0.01, how: { what: 8, m0: "2", m1: "0", m2: "0", m3: "0", m4: "2", m5: "0", m6: "0", m7: "0", m8: "2" } }] },
  "Math/conic-sections": { badge: "Cone cutter", tries: [["I cut it steeply?", { tilt: 80 }], ["I look at the curve alone?", { away: 1 }]], goals: [
    { t: "Cut a perfect circle.", hint: "Hold the blade level.", ok: s => s.is("Circle"), how: { tilt: 0 } },
    { t: "Catch the parabola.", hint: "The blade must be exactly as steep as the side of the cone.", ok: s => s.is("Parabola"), how: { open: 35, tilt: 55 } },
    { t: "Cut both halves of the cone at once.", hint: "Make the blade steeper than the cone.", ok: s => s.is("Hyperbola"), how: { tilt: 80 } }] },
  "Math/golden-spiral": { badge: "Sunflower gardener", main: ["plant", "angle", "arms"], tries: [["it were a pine cone?", { plant: 1, arms: 8, count: 260 }], ["it turned by a right angle?", { angle: 90, fine: 0 }]], goals: [
    { t: "Make a star with exactly five straight rows.", hint: "Two fifths of a full turn: 144 degrees.", ok: s => s.is("5 straight rows"), how: { angle: 144, fine: 0 } },
    { t: "Ruin the flower with a tiny change: less than one degree away from the golden angle.", hint: "Use 137.5 and move just a little, for example to 138.", ok: s => s.is("Close, but not golden"), how: { angle: 137.9, fine: 0 } },
    { t: "Colour the 34 spirals of the perfect flower.", hint: "Golden angle first. Then choose the group of 34.", ok: s => s.is("golden angle") && s.v("arms") === 34, how: { angle: 137.5, fine: 0.008, arms: 34 } }] },
  "Math/primes": { badge: "Prime hunter", tries: [["I look from above at 10,000 numbers?", { mode: 1, size: 101 }], ["I count to a million?", { mode: 2, upto: 6 }]], goals: [
    { t: "Find a prime number larger than 1,000.", hint: "Type numbers into the test field. 1,009 is a good try.", ok: s => s.d("Your number") !== 0 && +s.text("test").replace(/\D/g, "") > 1000 && Array.prototype.some.call(document.querySelectorAll("#c-data dd"), d => /yes, it is prime/.test(d.textContent)), how: { test: "1009" } },
    { t: "See the lines in the spiral: show more than 5,000 numbers.", hint: "Open the spiral and make it larger.", ok: s => s.tab("mode") === 1 && s.d("Numbers shown") > 5000, how: { mode: 1, size: 81 } },
    { t: "Find out how many primes there are below a million.", hint: "Open “How many?” and go to the end.", ok: s => s.tab("mode") === 2 && s.v("upto") === 6, how: { mode: 2, upto: 6 } }] },
  "Math/strange-attractors": { badge: "Butterfly keeper", tries: [["there were 300 points?", { crowd: 300 }], ["I see three wings?", { kind: 4 }]], goals: [
    { t: "Tame the butterfly: find a value without chaos.", hint: "Turn the heating down, below 24.", ok: s => s.v("kind") === 0 && s.is("Lorenz") && s.v("param") * 50 < 23 && s.v("param") * 50 > 2, how: { kind: 0, param: 0.38 } },
    { t: "Watch two points that start almost together drift apart.", hint: "Choose two points, a hair apart.", ok: s => s.v("crowd") === 2, how: { kind: 0, param: 0.56, crowd: 2 } }] },
  "Math/game-of-life": { badge: "Creator of worlds", main: ["start", "speed", "depth"], tries: [["I start with chaos?", { start: "random" }], ["the rules were different?", { rule: "2/", start: "rpent" }], ["I see a gun?", { start: "gun", speed: 20 }]], goals: [
    { t: "Find the pattern that beats like a heart, every three steps.", hint: "Its name sounds like a pulse.", ok: s => s.text("start") === "pulsar", how: { start: "pulsar" } },
    { t: "Let a world of random cells grow.", hint: "Choose random cells and press play.", ok: s => s.text("start") === "random" && s.d("Generation") >= 20, how: { start: "random" } },
    { t: "Build a tower of history with 50 layers or more.", hint: "Show more of the past.", ok: s => s.v("depth") >= 50, how: { depth: 60 } }] },
  "Math/pi": { badge: "Pi hunter", tries: [["I let it rain?", { mode: 3, rain: 600 }], ["I cut 96 slices?", { mode: 1, cuts: 96, lay: 100 }]], goals: [
    { t: "Beat Archimedes: trap pi with 96 corners.", hint: "Open “Trap”.", ok: s => s.tab("mode") === 2 && s.v("sides") === 96, how: { mode: 2, sides: 96 } },
    { t: "Roll the wheel exactly one full turn.", hint: "How far does it get? A little more than three.", ok: s => s.tab("mode") === 0 && s.v("roll") >= 0.999, how: { mode: 0, roll: 1 } },
    { t: "Turn the circle into an almost perfect rectangle.", hint: "Many slices, all laid out.", ok: s => s.tab("mode") === 1 && s.v("cuts") >= 80 && s.v("lay") >= 99, how: { mode: 1, cuts: 96, lay: 100 } }] },
  "Math/landscapes": { badge: "World builder", main: ["layers", "style", "rough", "sea", "sun", "ruler"], tries: [["it were a desert?", { mode: 0, style: 2, sea: 10, sun: 17.8 }], ["the sea rose?", { mode: 0, sea: 70 }], ["it were night?", { mode: 0, sun: 21 }]], goals: [
    { t: "Paint a sunset.", hint: "Move the time of day to just before 7 in the evening.", ok: s => s.v("sun") >= 18.45 && s.v("sun") <= 19.2, how: { sun: 18.7 } },
    { t: "Make very old, worn hills.", hint: "Rolling hills, and each layer only a little as high as the one before.", ok: s => s.v("style") === 0 && s.v("rough") <= 0.3, how: { mode: 0, style: 0, rough: 0.25 } },
    { t: "Find a coast that is more than 100 km long.", hint: "Rough land and a short ruler.", ok: s => s.tab("mode") === 1 && s.d("Your ruler") > 0 && +((document.getElementById("c-title").textContent.replace(/,/g, "").match(/\d+/) || [0])[0]) > 100, how: { mode: 1, style: 1, rough: 0.7, sea: 30, ruler: -1 } }] },
  "Math/flocking": { badge: "Bird whisperer", tries: [["a falcon came?", { hawk: 1 }], ["I flew with them?", { ride: 1 }], ["there were no rules?", { apart: 0, same: 0, close: 0, scatter: 1 }]], goals: [
    { t: "Turn the flock into a swarm of mosquitoes.", hint: "Switch off “fly like your neighbours”.", ok: s => s.v("same") === 0, how: { same: 0 } },
    { t: "Find out how blind birds fly: each one watches only one neighbour.", hint: "Move the number of neighbours to the left.", ok: s => s.v("look") === 1, how: { look: 1 } },
    { t: "Send in the falcon and keep the flock together.", hint: "All three rules on, the third one strong.", ok: s => s.on("hawk") && s.v("same") >= 50 && s.v("close") >= 70, how: { hawk: 1, same: 70, close: 90 } }] },
  "Math/epidemic": { badge: "Virus stopper", main: ["ill", "vac", "cut"], tries: [["it were measles?", { ill: "15" }], ["everybody stayed at home?", { cut: 75 }], ["nobody did anything?", { ill: "3", vac: 0, cut: 0 }]], goals: [
    { t: "Stop Covid-19 with a vaccine: no big outbreak.", hint: "More than two thirds must be protected.", ok: s => s.v("r0") >= 3 && s.v("vac") >= 67 && s.v("cut") < 10, how: { ill: "3", cut: 0, vac: 72 } },
    { t: "Stop measles.", hint: "It is the most contagious of all. You need almost everyone.", ok: s => s.v("r0") >= 15 && s.v("r0") * (1 - s.v("vac") / 100) * (1 - s.v("cut") / 100) < 1, how: { ill: "15", vac: 95, cut: 0 } },
    { t: "Stop Covid-19 without any vaccine.", hint: "Each person must meet far fewer others: about 70% less.", ok: s => s.v("r0") >= 3 && s.v("vac") === 0 && s.v("cut") >= 67, how: { ill: "3", vac: 0, cut: 70 } }] },
  "Math/shortest-path": { badge: "Navigator", tries: [["it were rush hour?", { jam: 1 }], ["there were no motorway?", { fast: 0 }], ["I look at another trip?", { trip: 1 }]], goals: [
    { t: "Find the same best way with far less work.", hint: "Use the method that knows where the goal is.", ok: s => s.v("algo") === 1, how: { algo: 1 } },
    { t: "Get fooled: find a way that is not the best one.", hint: "The greedy method only runs towards the goal.", ok: s => s.v("algo") === 2 && s.is("not the best"), how: { algo: 2, speed: 300 } }] },
  "Math/exponential-growth": { badge: "Royal accountant", tries: [["it were the last square?", { mode: 0, sq: 64 }], ["I owed money at 25%?", { mode: 1, what: 1, rate: 25, years: 15 }]], goals: [
    { t: "Find the first square with more than a million grains.", hint: "Each square doubles. It is a little after 20.", ok: s => s.tab("mode") === 0 && s.v("sq") === 21, how: { mode: 0, sq: 21 } },
    { t: "Become a millionaire: turn 5,000 into more than a million.", hint: "You need patience and a high interest rate.", ok: s => s.tab("mode") === 1 && s.v("what") === 0 && s.d("You have after this time") > 1e6, how: { mode: 1, what: 0, sum: 5000, rate: 12, years: 50 } },
    { t: "Double your money in exactly 12 years.", hint: "Rule of 72: divide 72 by 12.", ok: s => s.tab("mode") === 1 && s.v("years") === 12 && s.v("rate") === 6, how: { mode: 1, what: 0, rate: 6, years: 12 } }] }
};
