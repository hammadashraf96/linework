/**
 * Linework: a hundred original isometric line drawings that answer the pointer.
 * One function per drawing: drawing(el, { theme, label, play }) draws into el and returns { update, destroy }.
 */
import { scene } from "./scene";
import * as S1 from "./scenes/batch1";
import * as S2 from "./scenes/batch2";
import * as S3 from "./scenes/batch3";
import * as S4 from "./scenes/batch4";
import * as S5 from "./scenes/batch5";
import * as S0 from "./scenes/originals";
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
/** A car park barrier whose striped arm lifts as the pointer nears, and its lamp lights. */
export const barrier = /* @__PURE__ */ scene("barrier", "A car park barrier whose striped arm lifts as the pointer nears, and its lamp lights.", S1.barrier);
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
