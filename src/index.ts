/**
 * Linework: a hundred original isometric line drawings that answer the pointer, and fifty-five play drawings
 * (creatures, living type, dot fields, strings and toys) that answer it in flat, freer ways.
 * One function per drawing: drawing(el, { theme, label, play }) draws into el and returns { update, destroy }.
 */
import { scene } from "./scene";
export { materials } from "./scene";
import * as S1 from "./scenes/batch1";
import * as S2 from "./scenes/batch2";
import * as S3 from "./scenes/batch3";
import * as S4 from "./scenes/batch4";
import * as S5 from "./scenes/batch5";
import * as S0 from "./scenes/originals";
import { toy } from "./play/kit";
import * as C from "./play/creatures";
import * as T from "./play/type";
import * as D from "./play/dots";
import * as St from "./play/strings";
export type { Options, Figure } from "./kit";

/** A board of twelve cards: the cards near the pointer lift off it, the nearest most. */
export const jobs = /* @__PURE__ */ scene("jobs", "A board of twelve cards: the cards near the pointer lift off it, the nearest most.", S0.jobs);
/** A balance with a card on one pan and a stack on the other: it tips toward the side the pointer is on. */
export const scale = /* @__PURE__ */ scene("scale", "A balance with a card on one pan and a stack on the other: it tips toward the side the pointer is on.", S0.scale);
/** A resume on a desk pad: the lines under the pointer run out to full width and light up. */
export const resume = /* @__PURE__ */ scene("resume", "A resume on a desk pad: the lines under the pointer run out to full width and light up.", S0.resume);
/** An envelope: as the pointer nears, the flap swings open and a letter rises out. */
export const envelope = /* @__PURE__ */ scene("envelope", "An envelope: as the pointer nears, the flap swings open and a letter rises out.", S0.envelope);
/** A door in its frame: it swings open as the pointer nears, and light falls on the floor. */
export const door = /* @__PURE__ */ scene("door", "A door in its frame: it swings open as the pointer nears, and light falls on the floor.", S0.door);
/** A form of six fields: every field above the pointer is filled in and ticked, and Submit lights when all are done. */
export const form = /* @__PURE__ */ scene("form", "A form of six fields: every field above the pointer is filled in and ticked, and Submit lights when all are done.", S0.form);
/** Seven blocks standing as a stair: every block up to the pointer rises and lights. */
export const steps = /* @__PURE__ */ scene("steps", "Seven blocks standing as a stair: every block up to the pointer rises and lights.", S0.steps);

/* Drawn from scenes: parts and one behaviour each (see scene.ts). */
/** A twin-bell alarm clock whose minute hand points at the pointer, the hour hand following. */
export const clock = /* @__PURE__ */ scene("clock", "A twin-bell alarm clock whose minute hand points at the pointer, the hour hand following.", S1.clock);
/** A glasshouse on a brick plinth whose roof vents open one after another as the pointer moves along it. */
export const greenhouse = /* @__PURE__ */ scene("greenhouse", "A glasshouse on a brick plinth whose roof vents open one after another as the pointer moves along it.", S1.greenhouse);
/** A signal box lever in its notched quadrant that swings toward the side the pointer is on. */
export const lever = /* @__PURE__ */ scene("lever", "A signal box lever in its notched quadrant that swings toward the side the pointer is on.", S1.lever);
/** A ladder leaning on a wall whose rungs light from the bottom up as the pointer climbs. */
export const ladder = /* @__PURE__ */ scene("ladder", "A ladder leaning on a wall whose rungs light from the bottom up as the pointer climbs.", S1.ladder);
/** A monitor on its stand that turns toward the side the pointer is on, one long page on its screen. */
export const monitor = /* @__PURE__ */ scene("monitor", "A monitor on its stand that turns toward the side the pointer is on, one long page on its screen.", S1.monitor);
/** A toolbox whose lid swings open as the pointer nears, and the tray of tools inside rises. */
export const toolbox = /* @__PURE__ */ scene("toolbox", "A toolbox whose lid swings open as the pointer nears, and the tray of tools inside rises.", S1.toolbox);
/** A parking lot barrier whose striped arm lifts as the pointer nears, and its lamp lights. */
export const barrier = /* @__PURE__ */ scene("barrier", "A parking lot barrier whose striped arm lifts as the pointer nears, and its lamp lights.", S1.barrier);
/** A tray of paper clips beside a horseshoe magnet: the clips near the pointer jump up, as if it carried one. */
export const magnet = /* @__PURE__ */ scene("magnet", "A tray of paper clips beside a horseshoe magnet: the clips near the pointer jump up, as if it carried one.", S1.magnet);
/** A traffic light: the pointer's height picks which lamp is lit, and at rest it waits on red. */
export const traffic = /* @__PURE__ */ scene("traffic", "A traffic light: the pointer's height picks which lamp is lit, and at rest it waits on red.", S1.traffic);
/** Five archive boxes on a shelf: the one under the pointer slides out toward you. */
export const archive = /* @__PURE__ */ scene("archive", "Five archive boxes on a shelf: the one under the pointer slides out toward you.", S1.archive);
/** A ring-bound month on an easel: the days light up, one after another, as far as the pointer. */
export const calendar = /* @__PURE__ */ scene("calendar", "A ring-bound month on an easel: the days light up, one after another, as far as the pointer.", S1.calendar);
/** A card reader on a post: a key card is tapped on as the pointer nears, and the light comes on. */
export const reader = /* @__PURE__ */ scene("reader", "A card reader on a post: a key card is tapped on as the pointer nears, and the light comes on.", S1.reader);
/** A wooden chair that rocks back on its rear legs as the pointer nears. */
export const chair = /* @__PURE__ */ scene("chair", "A wooden chair that rocks back on its rear legs as the pointer nears.", S2.chair);
/** A window in a brick wall whose two louvred shutters swing open toward you as the pointer nears. */
export const shutters = /* @__PURE__ */ scene("shutters", "A window in a brick wall whose two louvred shutters swing open toward you as the pointer nears.", S2.shutters);
/** A wardrobe whose two panelled doors open as the pointer nears, showing what hangs inside. */
export const wardrobe = /* @__PURE__ */ scene("wardrobe", "A wardrobe whose two panelled doors open as the pointer nears, showing what hangs inside.", S2.wardrobe);
/** A fridge freezer whose door swings open as the pointer nears, with shelves, bottles and jars inside. */
export const fridge = /* @__PURE__ */ scene("fridge", "A fridge freezer whose door swings open as the pointer nears, with shelves, bottles and jars inside.", S2.fridge);
/** A cooker whose four burners light one after another as the pointer moves along the knobs. */
export const stove = /* @__PURE__ */ scene("stove", "A cooker whose four burners light one after another as the pointer moves along the knobs.", S2.stove);
/** A washing machine whose round door swings open as the pointer nears, and the drum spins. */
export const washer = /* @__PURE__ */ scene("washer", "A washing machine whose round door swings open as the pointer nears, and the drum spins.", S2.washer);
/** A mailbox on a post: as the pointer nears, the flag goes up and the door drops open. */
export const mailbox = /* @__PURE__ */ scene("mailbox", "A mailbox on a post: as the pointer nears, the flag goes up and the door drops open.", S2.mailbox);
/** A garden gate in a picket fence that swings open toward you as the pointer nears. */
export const gate = /* @__PURE__ */ scene("gate", "A garden gate in a picket fence that swings open toward you as the pointer nears.", S2.gate);
/** A garage whose roller door rolls up into its drum as the pointer nears. */
export const garage = /* @__PURE__ */ scene("garage", "A garage whose roller door rolls up into its drum as the pointer nears.", S2.garage);
/** A panel of four toggle switches that flip up and light their lamps as the pointer moves along it. */
export const switches = /* @__PURE__ */ scene("switches", "A panel of four toggle switches that flip up and light their lamps as the pointer moves along it.", S2.switches);
/** A teapot that tips to pour toward the side the pointer is on. */
export const teapot = /* @__PURE__ */ scene("teapot", "A teapot that tips to pour toward the side the pointer is on.", S2.teapot);
/** A toaster whose two slices pop up as the pointer nears. */
export const toaster = /* @__PURE__ */ scene("toaster", "A toaster whose two slices pop up as the pointer nears.", S2.toaster);
/** A storage jar whose screw lid turns and lifts off as the pointer nears. */
export const jar = /* @__PURE__ */ scene("jar", "A storage jar whose screw lid turns and lifts off as the pointer nears.", S2.jar);
/** A tray of five cups on saucers: the ones near the pointer lift off it. */
export const cups = /* @__PURE__ */ scene("cups", "A tray of five cups on saucers: the ones near the pointer lift off it.", S2.cups);
/** Three saucepans on a hob: the lids near the pointer lift off. */
export const pans = /* @__PURE__ */ scene("pans", "Three saucepans on a hob: the lids near the pointer lift off.", S2.pans);
/** A spice rack of six shaker jars: the one under the pointer tilts out toward you. */
export const spices = /* @__PURE__ */ scene("spices", "A spice rack of six shaker jars: the one under the pointer tilts out toward you.", S2.spices);
/** A birthday cake on a stand whose candles light one after another as the pointer moves across it. */
export const cake = /* @__PURE__ */ scene("cake", "A birthday cake on a stand whose candles light one after another as the pointer moves across it.", S2.cake);
/** An egg carton whose lid opens as the pointer nears, six eggs inside. */
export const eggs = /* @__PURE__ */ scene("eggs", "An egg carton whose lid opens as the pointer nears, six eggs inside.", S2.eggs);
/** A balanced-arm desk lamp on its base that turns to shine where the pointer is. */
export const desklamp = /* @__PURE__ */ scene("desklamp", "A balanced-arm desk lamp on its base that turns to shine where the pointer is.", S2.desklamp);
/** A shelf of ten books between bookends: the one under the pointer tips out toward you. */
export const bookshelf = /* @__PURE__ */ scene("bookshelf", "A shelf of ten books between bookends: the one under the pointer tips out toward you.", S2.bookshelf);
/** A smock windmill whose four lattice sails turn to follow the pointer around the hub. */
export const windmill = /* @__PURE__ */ scene("windmill", "A smock windmill whose four lattice sails turn to follow the pointer around the hub.", S3.windmill);
/** A lighthouse whose lit beam swings round to wherever the pointer is. */
export const lighthouse = /* @__PURE__ */ scene("lighthouse", "A lighthouse whose lit beam swings round to wherever the pointer is.", S3.lighthouse);
/** A tower crane whose jib turns to point where the pointer is, the hook hanging below. */
export const crane = /* @__PURE__ */ scene("crane", "A tower crane whose jib turns to point where the pointer is, the hook hanging below.", S3.crane);
/** A drawbridge whose two railed leaves rise as the pointer nears. */
export const drawbridge = /* @__PURE__ */ scene("drawbridge", "A drawbridge whose two railed leaves rise as the pointer nears.", S3.drawbridge);
/** A ridge tent whose door flap folds back against its side as the pointer nears, a sleeping bag inside. */
export const tent = /* @__PURE__ */ scene("tent", "A ridge tent whose door flap folds back against its side as the pointer nears, a sleeping bag inside.", S3.tent);
/** A sailing dinghy that heels over toward the side the pointer is on. */
export const sailboat = /* @__PURE__ */ scene("sailboat", "A sailing dinghy that heels over toward the side the pointer is on.", S3.sailboat);
/** A seesaw that tips down toward the side the pointer is on. */
export const seesaw = /* @__PURE__ */ scene("seesaw", "A seesaw that tips down toward the side the pointer is on.", S3.seesaw);
/** A xylophone: the bar under the pointer dips and lights, as if struck. */
export const xylophone = /* @__PURE__ */ scene("xylophone", "A xylophone: the bar under the pointer dips and lights, as if struck.", S3.xylophone);
/** A row of dominoes that topple, one into the next, as far as the pointer. */
export const dominoes = /* @__PURE__ */ scene("dominoes", "A row of dominoes that topple, one into the next, as far as the pointer.", S3.dominoes);
/** A telescope on a tripod that turns to look toward the pointer. */
export const telescope = /* @__PURE__ */ scene("telescope", "A telescope on a tripod that turns to look toward the pointer.", S3.telescope);
/** A desk fan that turns its head to blow toward the pointer, its blades spinning. */
export const fan = /* @__PURE__ */ scene("fan", "A desk fan that turns its head to blow toward the pointer, its blades spinning.", S3.fan);
/** A weathervane on a roof ridge whose arrow swings round to the pointer. */
export const vane = /* @__PURE__ */ scene("vane", "A weathervane on a roof ridge whose arrow swings round to the pointer.", S3.vane);
/** A pocket compass whose needle swings to point at the pointer. */
export const compass = /* @__PURE__ */ scene("compass", "A pocket compass whose needle swings to point at the pointer.", S3.compass);
/** An hourglass that turns over toward the side the pointer is on, its sand running down. */
export const hourglass = /* @__PURE__ */ scene("hourglass", "An hourglass that turns over toward the side the pointer is on, its sand running down.", S3.hourglass);
/** An abacus whose beads slide across, row by row, as far as the pointer. */
export const abacus = /* @__PURE__ */ scene("abacus", "An abacus whose beads slide across, row by row, as far as the pointer.", S3.abacus);
/** A forklift whose forks lift a crate on its pallet as the pointer nears. */
export const forklift = /* @__PURE__ */ scene("forklift", "A forklift whose forks lift a crate on its pallet as the pointer nears.", S3.forklift);
/** A conveyor belt whose parcels ride along toward the side the pointer is on. */
export const conveyor = /* @__PURE__ */ scene("conveyor", "A conveyor belt whose parcels ride along toward the side the pointer is on.", S3.conveyor);
/** Three solar panels on posts that turn together to face the pointer. */
export const solar = /* @__PURE__ */ scene("solar", "Three solar panels on posts that turn together to face the pointer.", S3.solar);
/** Wind chimes: the tube under the pointer swings out and rings. */
export const chimes = /* @__PURE__ */ scene("chimes", "Wind chimes: the tube under the pointer swings out and rings.", S3.chimes);
/** A printer that slides a printed page out as the pointer nears. */
export const printer = /* @__PURE__ */ scene("printer", "A printer that slides a printed page out as the pointer nears.", S4.printer);
/** A stapler whose arm presses shut as the pointer nears. */
export const stapler = /* @__PURE__ */ scene("stapler", "A stapler whose arm presses shut as the pointer nears.", S4.stapler);
/** A microscope whose tube lowers to the slide as the pointer nears. */
export const microscope = /* @__PURE__ */ scene("microscope", "A microscope whose tube lowers to the slide as the pointer nears.", S4.microscope);
/** A rack of six test tubes: the one under the pointer lifts out. */
export const tubes = /* @__PURE__ */ scene("tubes", "A rack of six test tubes: the one under the pointer lifts out.", S4.tubes);
/** A battery whose charge bars fill from the bottom up to the pointer. */
export const battery = /* @__PURE__ */ scene("battery", "A battery whose charge bars fill from the bottom up to the pointer.", S4.battery);
/** A speaker cabinet whose cones push out as the pointer nears. */
export const speaker = /* @__PURE__ */ scene("speaker", "A speaker cabinet whose cones push out as the pointer nears.", S4.speaker);
/** A metronome whose arm swings toward the side the pointer is on. */
export const metronome = /* @__PURE__ */ scene("metronome", "A metronome whose arm swings toward the side the pointer is on.", S4.metronome);
/** A camera on a tripod that turns to frame the pointer in its view. */
export const camera = /* @__PURE__ */ scene("camera", "A camera on a tripod that turns to frame the pointer in its view.", S4.camera);
/** A row of four street lights that switch on along the road as far as the pointer. */
export const streetlights = /* @__PURE__ */ scene("streetlights", "A row of four street lights that switch on along the road as far as the pointer.", S4.streetlights);
/** A rocket that lifts off its pad as the pointer nears. */
export const rocket = /* @__PURE__ */ scene("rocket", "A rocket that lifts off its pad as the pointer nears.", S4.rocket);
/** A cable car that rides along its cable toward the side the pointer is on. */
export const gondola = /* @__PURE__ */ scene("gondola", "A cable car that rides along its cable toward the side the pointer is on.", S4.gondola);
/** Five stacks of coins whose top coins hop up, one stack after another, as far as the pointer. */
export const coins = /* @__PURE__ */ scene("coins", "Five stacks of coins whose top coins hop up, one stack after another, as far as the pointer.", S4.coins);
/** A string of party bulbs that light up along the wire as far as the pointer. */
export const bulbs = /* @__PURE__ */ scene("bulbs", "A string of party bulbs that light up along the wire as far as the pointer.", S4.bulbs);
/** A pencil cup: the pencil under the pointer rises out of it. */
export const pencils = /* @__PURE__ */ scene("pencils", "A pencil cup: the pencil under the pointer rises out of it.", S4.pencils);
/** A pair of dice that hop and turn over as the pointer nears. */
export const dice = /* @__PURE__ */ scene("dice", "A pair of dice that hop and turn over as the pointer nears.", S4.dice);
/** A winners' podium: the trophy on the step under the pointer rises. */
export const podium = /* @__PURE__ */ scene("podium", "A winners' podium: the trophy on the step under the pointer rises.", S4.podium);
/** A thermometer whose column rises to the height of the pointer. */
export const thermometer = /* @__PURE__ */ scene("thermometer", "A thermometer whose column rises to the height of the pointer.", S4.thermometer);
/** A lawn sprinkler that turns its spray toward the pointer. */
export const sprinkler = /* @__PURE__ */ scene("sprinkler", "A lawn sprinkler that turns its spray toward the pointer.", S4.sprinkler);
/** A garden swing whose seat swings toward the side the pointer is on. */
export const swing = /* @__PURE__ */ scene("swing", "A garden swing whose seat swings toward the side the pointer is on.", S4.swing);
/** A little car that drives along the road toward the side the pointer is on. */
export const car = /* @__PURE__ */ scene("car", "A little car that drives along the road toward the side the pointer is on.", S4.car);
/** A wheelbarrow that tips its load forward over the wheel as the pointer nears. */
export const wheelbarrow = /* @__PURE__ */ scene("wheelbarrow", "A wheelbarrow that tips its load forward over the wheel as the pointer nears.", S4.wheelbarrow);
/** A rack of five dumbbells: the one under the pointer lifts off it. */
export const dumbbells = /* @__PURE__ */ scene("dumbbells", "A rack of five dumbbells: the one under the pointer lifts off it.", S5.dumbbells);
/** A bench vise whose jaw winds shut on a block as the pointer nears. */
export const vise = /* @__PURE__ */ scene("vise", "A bench vise whose jaw winds shut on a block as the pointer nears.", S5.vise);
/** A birdhouse on a post: a bird hops down from the roof to the perch as the pointer nears. */
export const birdhouse = /* @__PURE__ */ scene("birdhouse", "A birdhouse on a post: a bird hops down from the roof to the perch as the pointer nears.", S5.birdhouse);
/** An open beehive: the frame under the pointer lifts out with its comb. */
export const hive = /* @__PURE__ */ scene("hive", "An open beehive: the frame under the pointer lifts out with its comb.", S5.hive);
/** A stone well whose handle turns and whose bucket winds up out of it as the pointer nears. */
export const well = /* @__PURE__ */ scene("well", "A stone well whose handle turns and whose bucket winds up out of it as the pointer nears.", S5.well);
/** A flag that runs up its pole as the pointer nears. */
export const flag = /* @__PURE__ */ scene("flag", "A flag that runs up its pole as the pointer nears.", S5.flag);
/** A treasure chest whose lid opens on a heap of coins as the pointer nears. */
export const chest = /* @__PURE__ */ scene("chest", "A treasure chest whose lid opens on a heap of coins as the pointer nears.", S5.chest);
/** Washing on a line: the piece under the pointer billows out in the wind. */
export const laundry = /* @__PURE__ */ scene("laundry", "Washing on a line: the piece under the pointer billows out in the wind.", S5.laundry);
/** Four bar stools round a bar table: the ones near the pointer spin up on their screws. */
export const stools = /* @__PURE__ */ scene("stools", "Four bar stools round a bar table: the ones near the pointer spin up on their screws.", S5.stools);
/** A cluster of traffic cones: the ones near the pointer hop up and light. */
export const cones = /* @__PURE__ */ scene("cones", "A cluster of traffic cones: the ones near the pointer hop up and light.", S5.cones);
/** Six skittles that topple, row by row, as far as the pointer. */
export const pins = /* @__PURE__ */ scene("pins", "Six skittles that topple, row by row, as far as the pointer.", S5.pins);
/** A tower of wooden blocks: the middle block at the pointer's height slides half out. */
export const tower = /* @__PURE__ */ scene("tower", "A tower of wooden blocks: the middle block at the pointer's height slides half out.", S5.tower);
/** An old radio whose tuning needle slides toward the side the pointer is on. */
export const radio = /* @__PURE__ */ scene("radio", "An old radio whose tuning needle slides toward the side the pointer is on.", S5.radio);
/** A ballot box: a folded vote drops into the slot as the pointer nears. */
export const ballot = /* @__PURE__ */ scene("ballot", "A ballot box: a folded vote drops into the slot as the pointer nears.", S5.ballot);
/** A projector that throws a beam and a picture on to the screen as the pointer nears. */
export const projector = /* @__PURE__ */ scene("projector", "A projector that throws a beam and a picture on to the screen as the pointer nears.", S5.projector);
/** A stand mixer whose head tilts back from the bowl as the pointer nears. */
export const mixer = /* @__PURE__ */ scene("mixer", "A stand mixer whose head tilts back from the bowl as the pointer nears.", S5.mixer);
/** A kitchen tap: the handle turns and the water runs as the pointer nears. */
export const faucet = /* @__PURE__ */ scene("faucet", "A kitchen tap: the handle turns and the water runs as the pointer nears.", S5.faucet);
/** A hammock between two posts that sways toward the side the pointer is on. */
export const hammock = /* @__PURE__ */ scene("hammock", "A hammock between two posts that sways toward the side the pointer is on.", S5.hammock);
/** A periscope rising from the water whose head turns to look at the pointer. */
export const periscope = /* @__PURE__ */ scene("periscope", "A periscope rising from the water whose head turns to look at the pointer.", S5.periscope);
/** An open book whose pages turn over, one after another, as far as the pointer. */
export const book = /* @__PURE__ */ scene("book", "An open book whose pages turn over, one after another, as far as the pointer.", S5.book);
/** A pedal bin whose lid flips open as the pointer nears, the pedal pressed down. */
export const bin = /* @__PURE__ */ scene("bin", "A pedal bin whose lid flips open as the pointer nears, the pedal pressed down.", S5.bin);

/* The play kinds (src/play): flat drawings that run every frame from the pointer's place, speed and stillness. */
/** An inchworm crawls after the pointer. Stop, and it spins a cocoon; wait, and a moth comes out and flies to the pointer. */
export const inchworm = /* @__PURE__ */ toy("inchworm", "An inchworm crawls after the pointer. Stop, and it spins a cocoon; wait, and a moth comes out and flies to the pointer.", C.inchworm);
/** Five owls on a branch: their eyes follow the pointer, they blink, and when it goes they fall asleep. */
export const owls = /* @__PURE__ */ toy("owls", "Five owls on a branch: their eyes follow the pointer, they blink, and when it goes they fall asleep.", C.owls);
/** A snail slides after the pointer and leaves a shining trail. Move fast and it pulls into its shell. */
export const snail = /* @__PURE__ */ toy("snail", "A snail slides after the pointer and leaves a shining trail. Move fast and it pulls into its shell.", C.snail);
/** A school of fish swims after the pointer. Dash through them and they scatter. */
export const fish = /* @__PURE__ */ toy("fish", "A school of fish swims after the pointer. Dash through them and they scatter.", C.fish);
/** A cat on a cushion watches the pointer; its pupils widen as it comes near and its tail swishes faster. Press, and it purrs. */
export const cat = /* @__PURE__ */ toy("cat", "A cat on a cushion watches the pointer; its pupils widen as it comes near and its tail swishes faster. Press, and it purrs.", C.cat);
/** Fireflies drift over long grass. Point, and they gather round and glow brighter; leave, and they wander home. */
export const fireflies = /* @__PURE__ */ toy("fireflies", "Fireflies drift over long grass. Point, and they gather round and glow brighter; leave, and they wander home.", C.fireflies);
/** Four birds on a wire: come near one and it flies up; move away and it lands again. */
export const birds = /* @__PURE__ */ toy("birds", "Four birds on a wire: come near one and it flies up; move away and it lands again.", C.birds);
/** A jellyfish pulses after the pointer, its tentacles trailing in the water behind it. */
export const jellyfish = /* @__PURE__ */ toy("jellyfish", "A jellyfish pulses after the pointer, its tentacles trailing in the water behind it.", C.jellyfish);
/** Six moles in a lawn: they peek out of the holes far from the pointer and duck down in the ones it comes near. */
export const moles = /* @__PURE__ */ toy("moles", "Six moles in a lawn: they peek out of the holes far from the pointer and duck down in the ones it comes near.", C.moles);
/** A spider on its thread: it lets itself down toward the pointer and climbs back up when it leaves. */
export const spider = /* @__PURE__ */ toy("spider", "A spider on its thread: it lets itself down toward the pointer and climbs back up when it leaves.", C.spider);
/** The letters run from the pointer and spring back into the word when it moves on. */
export const scatter = /* @__PURE__ */ toy("scatter", "The letters run from the pointer and spring back into the word when it moves on.", T.scatter);
/** The letters lean toward the pointer and swell as it comes near, as if it pulled them. */
export const pull = /* @__PURE__ */ toy("pull", "The letters lean toward the pointer and swell as it comes near, as if it pulled them.", T.pull);
/** A ripple runs out along the word from where the pointer is, and the letters ride it. */
export const waves = /* @__PURE__ */ toy("waves", "A ripple runs out along the word from where the pointer is, and the letters ride it.", T.waves);
/** The letters nearest the pointer grow heavy; the rest stay light. */
export const weight = /* @__PURE__ */ toy("weight", "The letters nearest the pointer grow heavy; the rest stay light.", T.weight);
/** Five cards: each turns over as the pointer passes, from one word to another. */
export const flip = /* @__PURE__ */ toy("flip", "Five cards: each turns over as the pointer passes, from one word to another.", T.flip);
/** The letters near the pointer scramble into noise and settle back into the word as it moves away. */
export const scramble = /* @__PURE__ */ toy("scramble", "The letters near the pointer scramble into noise and settle back into the word as it moves away.", T.scramble);
/** A word drawn as an outline: inside a lens round the pointer it is solid ink. */
export const spotlight = /* @__PURE__ */ toy("spotlight", "A word drawn as an outline: inside a lens round the pointer it is solid ink.", T.spotlight);
/** Letters hanging on threads from a rail: brush past and they swing. */
export const hanging = /* @__PURE__ */ toy("hanging", "Letters hanging on threads from a rail: brush past and they swing.", T.hanging);
/** The letters stretch tall toward the pointer, the nearest most, standing on their baseline. */
export const stretch = /* @__PURE__ */ toy("stretch", "The letters stretch tall toward the pointer, the nearest most, standing on their baseline.", T.stretch);
/** The letters leave their line and circle the pointer; when it goes they fall back into the word. */
export const orbit = /* @__PURE__ */ toy("orbit", "The letters leave their line and circle the pointer; when it goes they fall back into the word.", T.orbit);
/** A halftone sunset: the dots part round the pointer like a hand through sand, and settle back. */
export const halftone = /* @__PURE__ */ toy("halftone", "A halftone sunset: the dots part round the pointer like a hand through sand, and settle back.", D.halftone);
/** A field of characters: round the pointer they turn denser, and a ring of them ripples out as it moves. */
export const ascii = /* @__PURE__ */ toy("ascii", "A field of characters: round the pointer they turn denser, and a ring of them ripples out as it moves.", D.ascii);
/** A scratch card: rub it and the silver comes off, showing the drawing underneath. Leave it, and it slowly covers over again. */
export const scratch = /* @__PURE__ */ toy("scratch", "A scratch card: rub it and the silver comes off, showing the drawing underneath. Leave it, and it slowly covers over again.", D.scratch);
/** A dark room: the pointer is a torch, and only what its beam falls on can be seen. */
export const torch = /* @__PURE__ */ toy("torch", "A dark room: the pointer is a torch, and only what its beam falls on can be seen.", D.torch);
/** A word made of dots: the pointer blows them apart, and they drift back into their letters. */
export const dotword = /* @__PURE__ */ toy("dotword", "A word made of dots: the pointer blows them apart, and they drift back into their letters.", D.dotword);
/** A grid of dots like a pond: moving the pointer drops ripples that spread and fade. */
export const ripple = /* @__PURE__ */ toy("ripple", "A grid of dots like a pond: moving the pointer drops ripples that spread and fade.", D.ripple);
/** A pin-art board: the pins under the pointer are pushed up into a dome, and slide back when it lifts. */
export const pinart = /* @__PURE__ */ toy("pinart", "A pin-art board: the pins under the pointer are pushed up into a dome, and slide back when it lifts.", D.pinart);
/** A sun in an ordered dither, the pointer's place setting where the sun stands and how bright the sky is. */
export const dither = /* @__PURE__ */ toy("dither", "A sun in an ordered dither, the pointer's place setting where the sun stands and how bright the sky is.", D.dither);
/** A leaf: wherever the pointer goes over it a bite is taken; leave it alone and it grows back. */
export const bite = /* @__PURE__ */ toy("bite", "A leaf: wherever the pointer goes over it a bite is taken; leave it alone and it grows back.", D.bite);
/** Graph paper under a magnifying glass: the lines swell inside the lens wherever the pointer holds it. */
export const lens = /* @__PURE__ */ toy("lens", "Graph paper under a magnifying glass: the lines swell inside the lens wherever the pointer holds it.", D.lens);
/** A spider's web between two twigs: the pointer pushes the threads aside and they spring back, trembling. */
export const web = /* @__PURE__ */ toy("web", "A spider's web between two twigs: the pointer pushes the threads aside and they spring back, trembling.", St.web);
/** Paper tags hanging on strings from a rail: brush through them and they swing and twist. */
export const tags = /* @__PURE__ */ toy("tags", "Paper tags hanging on strings from a rail: brush through them and they swing and twist.", St.tags);
/** A bead curtain in a doorway: the strands part round the pointer and swing shut behind it. */
export const beads = /* @__PURE__ */ toy("beads", "A bead curtain in a doorway: the strands part round the pointer and swing shut behind it.", St.beads);
/** A wrapped present: come near and the bow unties, the lid lifts off and confetti jumps out. */
export const gift = /* @__PURE__ */ toy("gift", "A wrapped present: come near and the bow unties, the lid lifts off and confetti jumps out.", St.gift);
/** A copier: come near and the light runs under the glass, then a copy slides out with its lines on it. */
export const copier = /* @__PURE__ */ toy("copier", "A copier: come near and the light runs under the glass, then a copy slides out with its lines on it.", St.copier);
/** Bunting strung between two posts: run the pointer along it and the flags flutter and bounce. */
export const bunting = /* @__PURE__ */ toy("bunting", "Bunting strung between two posts: run the pointer along it and the flags flutter and bounce.", St.bunting);
/** A harp of eight strings: sweep across them and each one you cross rings, shaking and lighting up. */
export const harp = /* @__PURE__ */ toy("harp", "A harp of eight strings: sweep across them and each one you cross rings, shaking and lighting up.", St.harp);
/** A Newton's cradle: pull an end ball out toward the pointer, move away, and it falls and knocks the far one out. */
export const cradle = /* @__PURE__ */ toy("cradle", "A Newton's cradle: pull an end ball out toward the pointer, move away, and it falls and knocks the far one out.", St.cradle);
/** A yo-yo on its string from a finger: it runs down to the pointer's height, spinning, and climbs back when it leaves. */
export const yoyo = /* @__PURE__ */ toy("yoyo", "A yo-yo on its string from a finger: it runs down to the pointer's height, spinning, and climbs back when it leaves.", St.yoyo);
/** A pendant lamp with a pull cord: catch the bead and pull it down to switch the light on or off. */
export const cord = /* @__PURE__ */ toy("cord", "A pendant lamp with a pull cord: catch the bead and pull it down to switch the light on or off.", St.cord);

/* v0.6 play drawings */
/** A koi pond under lily pads: the koi wander on their own and dart away from the pointer; moving it drops ripples. */
export const koi = /* @__PURE__ */ toy("koi", "A koi pond under lily pads: the koi wander on their own and dart away from the pointer; moving it drops ripples.", C.koi);
/** A frog on a lily pad: its eyes follow the pointer, a fly; hold still near it and its tongue snaps out and catches it. */
export const frog = /* @__PURE__ */ toy("frog", "A frog on a lily pad: its eyes follow the pointer, a fly; hold still near it and its tongue snaps out and catches it.", C.frog);
/** A word in wet paint: the letters near the pointer start to drip, and the drips run down and dry where they stop. */
export const drip = /* @__PURE__ */ toy("drip", "A word in wet paint: the letters near the pointer start to drip, and the drips run down and dry where they stop.", T.drip);
/** A stencil over a wall: the pointer sprays paint, and only what passes through the cut-out letters stays on the wall. */
export const stencil = /* @__PURE__ */ toy("stencil", "A stencil over a wall: the pointer sprays paint, and only what passes through the cut-out letters stays on the wall.", T.stencil, [[110, 160], [200, 150], [300, 165], [150, 175], null]);
/** A fogged window at night: wipe it with the pointer to see the street, drops run down the clear streaks, and it slowly fogs over again. */
export const fog = /* @__PURE__ */ toy("fog", "A fogged window at night: wipe it with the pointer to see the street, drops run down the clear streaks, and it slowly fogs over again.", D.fog);
/** A riveted steel plate: the pointer is the light, and every rivet's shine and shadow turn with it. */
export const rivets = /* @__PURE__ */ toy("rivets", "A riveted steel plate: the pointer is the light, and every rivet's shine and shadow turn with it.", D.rivets);
/** Ridge lines, one behind another: under the pointer they lift into a hill, and settle flat when it goes. */
export const ridges = /* @__PURE__ */ toy("ridges", "Ridge lines, one behind another: under the pointer they lift into a hill, and settle flat when it goes.", D.ridges);
/** A cabin in falling snow: flakes settle on the roof and the ground; the pointer blows them about and sweeps the roof clear. */
export const snow = /* @__PURE__ */ toy("snow", "A cabin in falling snow: flakes settle on the roof and the ground; the pointer blows them about and sweeps the roof clear.", D.snow, [[150, 140], [250, 140], [200, 110], null]);
/** A landscape that paints itself as the pointer crosses it: sky first, then hills, the house and the small things last. */
export const paint = /* @__PURE__ */ toy("paint", "A landscape that paints itself as the pointer crosses it: sky first, then hills, the house and the small things last.", D.paint, [[60, 160], [200, 150], [345, 170], null]);
/** A bell under a wooden beam: sweep the pointer across it and it swings and rings, the sound spreading out in rings. */
export const bell = /* @__PURE__ */ toy("bell", "A bell under a wooden beam: sweep the pointer across it and it swings and rings, the sound spreading out in rings.", St.bell, [[120, 150], [290, 160], [110, 170], [300, 150], null]);
/** A cinema ticket: run the pointer down its dotted line and the stub tears away and falls; a fresh one slides in. */
export const tear = /* @__PURE__ */ toy("tear", "A cinema ticket: run the pointer down its dotted line and the stub tears away and falls; a fresh one slides in.", St.tear, [[270, 92], [270, 160], [270, 236], null]);
/** A sand pendulum seen from above: it swings on its own and lets out a line of sand; come near the cone and it follows you. */
export const sand = /* @__PURE__ */ toy("sand", "A sand pendulum seen from above: it swings on its own and lets out a line of sand; come near the cone and it follows you.", St.sand);
/** A garden bed: rest the pointer over the soil and a seed is planted there; it sprouts, leafs and flowers, and sways as you pass. */
export const garden = /* @__PURE__ */ toy("garden", "A garden bed: rest the pointer over the soil and a seed is planted there; it sprouts, leafs and flowers, and sways as you pass.", St.garden, [[90, 232], [200, 232], [310, 232], null]);
/** A six-piece jigsaw, scattered: the piece under the pointer slides home and clicks in; finish it and the picture lights. */
export const puzzle = /* @__PURE__ */ toy("puzzle", "A six-piece jigsaw, scattered: the piece under the pointer slides home and clicks in; finish it and the picture lights.", St.puzzle, [[120, 120], [200, 120], [280, 120], [120, 200], [200, 200], [280, 200], null]);
/** A lava lamp: the wax drifts up when it warms and sinks when it cools; bring the pointer close and it heats up and quickens. */
export const lava = /* @__PURE__ */ toy("lava", "A lava lamp: the wax drifts up when it warms and sinks when it cools; bring the pointer close and it heats up and quickens.", St.lava);
